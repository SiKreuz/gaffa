import { assert, describe, expect } from "vitest";

import type { GigId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  actor,
  buildExpenseInput,
  buildIncomeInput,
  buildLedgerEntryInput,
} from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { compareText } from "#lib/sort.js";

import { addEntry, updateEntry } from "./ledger.service";
import { listGigEntries } from "./ledgerList.service";
import { listPayouts, markPaid, markUnpaid } from "./payout.service";
import { getSettlement, reopen, settle } from "./settle.service";

const longAgo = new Date("2000-01-01T00:00:00Z");

const settleBetween = (db: Db, gigId: GigId, by: UserId, played: UserId[]) =>
  settle(db, { gigId }, { by, played: [{ gigId, userIds: played }] });

const sorted = (lines: string[]) => lines.toSorted(compareText);

const refs = (items: { kind: "entry" | "share"; id: string }[]) =>
  sorted(items.map(({ kind, id }) => `${kind}:${id}`));

describe("payouts", () => {
  test("lists open shares, money paid out of pocket and cash held", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const editor = actor(lena.id);
    const target = { gigId: gig.id, actor: editor };
    await addEntry(db, root, target, buildIncomeInput(300));
    await addEntry(db, root, target, buildExpenseInput({ amount: 96.4, heldById: jonas.id }));
    await addEntry(db, root, target, buildIncomeInput(235));
    await settleBetween(db, gig.id, lena.id, [lena.id, jonas.id]);

    const { open } = await listPayouts(db, longAgo);

    expect(
      sorted(open.map((item) => `${item.kind} ${item.person.name} ${item.amount}`)),
    ).toStrictEqual(
      sorted([`entry ${jonas.name} 96.4`, `share ${jonas.name} 219.3`, `share ${lena.name} 219.3`]),
    );
    expect(open.every((item) => item.scope.kind === "gig" && item.scope.gig.id === gig.id)).toBe(
      true,
    );
  });

  test("ticks items paid with who and when, and undoes it", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const [lena, jonas] = [await insertUser(), await insertUser()];
    const target = { gigId: gig.id, actor: actor(lena.id) };
    await addEntry(db, root, target, buildIncomeInput(100));
    await addEntry(
      db,
      root,
      target,
      buildLedgerEntryInput({ direction: "income", amount: 40, heldById: jonas.id }),
    );
    await settleBetween(db, gig.id, lena.id, [jonas.id]);
    const before = await listPayouts(db, longAgo);

    await markPaid(db, before.open, lena.id);
    const paid = await listPayouts(db, longAgo);
    await markUnpaid(db, paid.paid);
    const undone = await listPayouts(db, longAgo);

    expect(paid.open).toStrictEqual([]);
    expect(refs(paid.paid)).toStrictEqual(refs(before.open));
    expect(paid.paid.every((item) => item.paidBy === lena.name && item.paidAt !== null)).toBe(true);
    expect(refs(undone.open)).toStrictEqual(refs(before.open));
  });

  test("lists only what was paid since the given time", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const lena = await insertUser();
    const target = { gigId: gig.id, actor: actor(lena.id) };
    await addEntry(db, root, target, buildExpenseInput({ heldById: lena.id }));
    const { open } = await listPayouts(db, longAgo);
    await markPaid(db, open, lena.id);

    const { paid } = await listPayouts(db, new Date(Date.now() + 60_000));

    expect(paid).toStrictEqual([]);
  });

  test("leaves entries of the band account alone", async ({ db, root, insertGig, insertUser }) => {
    const gig = await insertGig();
    const lena = await insertUser();
    await addEntry(db, root, { gigId: gig.id, actor: actor(lena.id) }, buildExpenseInput());
    const [entry] = await listGigEntries(db, gig.id);
    assert(entry);

    await markPaid(db, [{ kind: "entry", id: entry.id }], lena.id);
    const [after] = await listGigEntries(db, gig.id);

    expect(after?.settledAt).toBeNull();
  });

  test("leaves a share of nothing unticked, so its gig can still be reopened", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const lena = await insertUser();
    await settleBetween(db, gig.id, lena.id, [lena.id]);
    const settlement = await getSettlement(db, { gigId: gig.id });
    const [share] = settlement?.shares ?? [];
    assert(share);

    await markPaid(db, [{ kind: "share", id: share.id }], lena.id);
    const outcome = await reopen(db, { gigId: gig.id });

    expect(share.amount).toBe(0);
    expect(outcome).toBe("reopened");
  });
});

describe("a ticked item", () => {
  test("locks its entry until it is un-ticked", async ({ db, root, insertGig, insertUser }) => {
    const gig = await insertGig();
    const lena = await insertUser();
    const target = { gigId: gig.id, actor: actor(lena.id) };
    await addEntry(db, root, target, buildExpenseInput({ heldById: lena.id }));
    const [entry] = await listGigEntries(db, gig.id);
    assert(entry);
    const ref = { kind: "entry" as const, id: entry.id };

    await markPaid(db, [ref], lena.id);
    const locked = await updateEntry(db, root, { ...target, id: entry.id }, buildExpenseInput());
    await markUnpaid(db, [ref]);
    const saved = await updateEntry(db, root, { ...target, id: entry.id }, buildExpenseInput());

    expect([locked, saved]).toStrictEqual(["settled", "saved"]);
  });

  test("keeps the gig settled until its share is un-ticked", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const lena = await insertUser();
    await addEntry(db, root, { gigId: gig.id, actor: actor(lena.id) }, buildIncomeInput(50));
    await settleBetween(db, gig.id, lena.id, [lena.id]);
    const { open } = await listPayouts(db, longAgo);

    await markPaid(db, open, lena.id);
    const refused = await reopen(db, { gigId: gig.id });
    await markUnpaid(db, open);
    const reopened = await reopen(db, { gigId: gig.id });

    expect([refused, reopened]).toStrictEqual(["sharePaid", "reopened"]);
  });
});
