import { assert, describe, expect } from "vitest";

import type { GigId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  actor,
  buildExpenseInput,
  buildLedgerEntryInput,
  receiptFile,
} from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import type { CheckKind } from "../checks";
import type { LedgerEntryInput } from "../finance.schema";
import { setChecks } from "./check.service";
import { addEntry, deleteEntry, updateEntry } from "./ledger.service";
import { listGigEntries } from "./ledgerList.service";

type Setup = { db: Db; root: string; gigId: GigId; by: UserId };

async function checkedEntry(
  { db, root, gigId, by }: Setup,
  input: LedgerEntryInput,
  checks: readonly CheckKind[],
) {
  await addEntry(db, root, { gigId, actor: actor(by) }, input);
  const [entry] = await listGigEntries(db, gigId);
  assert(entry);
  const items = [{ kind: "entry" as const, id: entry.id }];
  for (const check of checks) {
    await setChecks(db, { items, check, on: true }, by);
  }
  return entry;
}

describe("ledger entries with checks", () => {
  test.for(["filed", "booked"] as const)(
    "locks a member out of their entry once it is %s",
    async (check, { db, root, insertGig, insertUser }) => {
      const { id: gigId } = await insertGig();
      const { id: me } = await insertUser();
      const input = buildExpenseInput({ heldById: me });
      const entry = await checkedEntry({ db, root, gigId, by: me }, input, [check]);
      const target = { gigId, id: entry.id, actor: actor(me, "own") };

      const outcomes = [
        await updateEntry(db, root, target, input),
        await deleteEntry(db, root, target),
      ];

      expect(outcomes).toStrictEqual(["checked", "checked"]);
    },
  );

  test("refuses a member adding a receipt to a checked entry", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: me } = await insertUser();
    const input = buildExpenseInput({ heldById: me });
    const entry = await checkedEntry({ db, root, gigId, by: me }, input, ["filed"]);
    const target = { gigId, id: entry.id, actor: actor(me, "own") };

    const outcome = await updateEntry(db, root, target, { ...input, receipt: receiptFile() });
    const [after] = await listGigEntries(db, gigId);

    expect(outcome).toBe("checked");
    expect(after?.receipt).toBeNull();
  });

  test("lets finance change an entry that is filed and booked", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: treasurer } = await insertUser();
    const input = buildExpenseInput();
    const entry = await checkedEntry({ db, root, gigId, by: treasurer }, input, [
      "filed",
      "booked",
    ]);
    const target = { gigId, id: entry.id, actor: actor(treasurer) };

    const outcome = await updateEntry(db, root, target, { ...input, note: "Tankstelle" });

    expect(outcome).toBe("saved");
  });

  test("refuses finance a band-account income once it is received", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: treasurer } = await insertUser();
    const input = buildLedgerEntryInput({ direction: "income", category: "fee", heldById: null });
    const entry = await checkedEntry({ db, root, gigId, by: treasurer }, input, ["settled"]);
    const target = { gigId, id: entry.id, actor: actor(treasurer) };

    const outcomes = [
      await updateEntry(db, root, target, { ...input, note: "Gage" }),
      await deleteEntry(db, root, target),
    ];

    expect(outcomes).toStrictEqual(["settled", "settled"]);
  });

  test.for([
    ["amount", { amount: 12.34 }],
    ["date", { date: "2020-01-01" }],
    ["category", { category: "gear" }],
    ["direction", { direction: "income" }],
  ] as const)(
    "unticks In EÜR when finance changes the %s",
    async ([, change], { db, root, insertGig, insertUser }) => {
      const { id: gigId } = await insertGig();
      const { id: treasurer } = await insertUser();
      const input = buildExpenseInput({ amount: 50, date: "2026-11-01", category: "travel" });
      const entry = await checkedEntry({ db, root, gigId, by: treasurer }, input, ["booked"]);
      const target = { gigId, id: entry.id, actor: actor(treasurer) };

      const outcome = await updateEntry(db, root, target, { ...input, ...change });
      const [after] = await listGigEntries(db, gigId);

      expect(outcome).toBe("unbooked");
      expect(after?.bookedAt).toBeNull();
    },
  );

  test("keeps In EÜR when finance changes only the note", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: treasurer } = await insertUser();
    const input = buildExpenseInput();
    const entry = await checkedEntry({ db, root, gigId, by: treasurer }, input, ["booked"]);
    const target = { gigId, id: entry.id, actor: actor(treasurer) };

    const outcome = await updateEntry(db, root, target, { ...input, note: "Maut" });
    const [after] = await listGigEntries(db, gigId);

    expect(outcome).toBe("saved");
    expect(after?.bookedAt).toBeInstanceOf(Date);
  });
});
