import { assert, describe, expect } from "vitest";

import type { LedgerEntryInput } from "#lib/finance/finance.schema.js";
import { actor, buildLedgerEntryInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { deleteUser } from "#lib/user/server/user.service.js";

import type { LedgerEntry } from "../finance.types";
import { addGigEntry, deleteGigEntry, hasLedgerEntries, updateGigEntry } from "./ledger.service";
import { listGigEntries } from "./ledgerList.service";

const booked = ({
  direction,
  category,
  amount,
  date,
  note,
}: Pick<
  LedgerEntryInput | LedgerEntry,
  "direction" | "category" | "amount" | "date" | "note"
>) => ({
  direction,
  category,
  amount,
  date,
  note,
});

describe("ledger service", () => {
  test("adds an entry to a gig and lists it", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    const input = buildLedgerEntryInput({ amount: 96.4 });

    const added = await addGigEntry(db, root, { gigId, actor: actor(userId) }, input);
    const [entry] = await listGigEntries(db, gigId);

    expect(added).toBe("saved");
    expect(entry).toMatchObject({
      ...booked(input),
      heldBy: null,
      createdById: userId,
      settledAt: null,
      receipt: null,
    });
  });

  test("names who paid, also once they are deleted", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const [admin, paid] = [await insertUser(), await insertUser()];
    const input = buildLedgerEntryInput({ heldById: paid.id });
    await addGigEntry(db, root, { gigId, actor: actor(admin.id) }, input);
    await deleteUser(db, admin.id, paid.id);

    const [entry] = await listGigEntries(db, gigId);

    expect(entry?.heldBy).toStrictEqual({ id: paid.id, name: paid.name });
  });

  test("lists a gig's entries by date, oldest first", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    const by = { gigId, actor: actor(userId) };
    await addGigEntry(db, root, by, buildLedgerEntryInput({ date: "2026-11-16" }));
    await addGigEntry(db, root, by, buildLedgerEntryInput({ date: "2026-11-14" }));

    const entries = await listGigEntries(db, gigId);

    expect(entries.map((entry) => entry.date)).toStrictEqual(["2026-11-14", "2026-11-16"]);
  });

  test("keeps the entries of other gigs apart", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: otherId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, root, { gigId: otherId, actor: actor(userId) }, buildLedgerEntryInput());

    const entries = await listGigEntries(db, gigId);

    expect(entries).toStrictEqual([]);
  });

  test("refuses an entry on an unknown gig", async ({ db, root, insertUser }) => {
    const { id: userId } = await insertUser();

    const added = await addGigEntry(
      db,
      root,
      { gigId: fakeId("gig"), actor: actor(userId) },
      buildLedgerEntryInput(),
    );

    expect(added).toBe("notFound");
  });

  test("updates an entry and keeps its id", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, root, { gigId, actor: actor(userId) }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    const changed = buildLedgerEntryInput({ amount: 12.34 });

    const updated = await updateGigEntry(
      db,
      root,
      { gigId, id: entry.id, actor: actor(userId) },
      changed,
    );
    const entries = await listGigEntries(db, gigId);

    expect(updated).toBe("saved");
    expect(entries.map((row) => ({ id: row.id, ...booked(row) }))).toStrictEqual([
      { id: entry.id, ...booked(changed) },
    ]);
  });

  test("updates no entry of another gig", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: otherId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, root, { gigId: otherId, actor: actor(userId) }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, otherId);
    assert(entry);

    const updated = await updateGigEntry(
      db,
      root,
      { gigId, id: entry.id, actor: actor(userId) },
      buildLedgerEntryInput(),
    );

    expect(updated).toBe("notFound");
    expect(await listGigEntries(db, otherId)).toStrictEqual([entry]);
  });

  test("deletes an entry, and a second delete does nothing", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, root, { gigId, actor: actor(userId) }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    const target = { gigId, id: entry.id, actor: actor(userId) };

    const outcomes = [
      await deleteGigEntry(db, root, target),
      await deleteGigEntry(db, root, target),
    ];

    expect(outcomes).toStrictEqual(["deleted", "deleted"]);
    expect(await listGigEntries(db, gigId)).toStrictEqual([]);
  });

  test("deletes no entry of another gig", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: otherId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, root, { gigId: otherId, actor: actor(userId) }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, otherId);
    assert(entry);

    await deleteGigEntry(db, root, { gigId, id: entry.id, actor: actor(userId) });

    expect(await listGigEntries(db, otherId)).toHaveLength(1);
  });

  test("tells whether a gig has entries", async ({ db, root, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    const before = await hasLedgerEntries(db, gigId);
    await addGigEntry(db, root, { gigId, actor: actor(userId) }, buildLedgerEntryInput());

    const after = await hasLedgerEntries(db, gigId);

    expect([before, after]).toStrictEqual([false, true]);
  });
});
