import { assert, describe, expect } from "vitest";

import type { LedgerEntryInput } from "#lib/finance/finance.schema.js";
import type { LedgerEntryId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { actor, buildExpenseInput, buildLedgerEntryInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { setChecks } from "./check.service";
import { addEntry } from "./ledger.service";
import { listAllEntries } from "./ledgerList.service";

const refs = (ids: readonly LedgerEntryId[]) => ids.map((id) => ({ kind: "entry" as const, id }));

async function addOnBand(db: Db, root: string, by: UserId, input: LedgerEntryInput) {
  await addEntry(db, root, { actor: actor(by) }, input);
  const entries = await listAllEntries(db);
  const added = entries.find((entry) => entry.note === input.note);
  assert(added);
  return added.id;
}

describe("setChecks", () => {
  test("ticks a check on each entry and records who ticked it", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const first = await addOnBand(db, root, treasurer, buildExpenseInput());
    const second = await addOnBand(db, root, treasurer, buildExpenseInput());

    await setChecks(db, { items: refs([first, second]), check: "filed", on: true }, treasurer);
    const rows = await db.orm.LedgerEntry.all();

    expect(rows.map((row) => row.filedAt)).toStrictEqual([
      expect.any(Temporal.Instant),
      expect.any(Temporal.Instant),
    ]);
    expect(rows.map((row) => row.filedById)).toStrictEqual([treasurer, treasurer]);
    expect(rows.map((row) => row.bookedAt)).toStrictEqual([null, null]);
  });

  test("keeps the first stamp when a check is ticked again", async ({ db, root, insertUser }) => {
    const [lena, mara] = [await insertUser(), await insertUser()];
    const id = await addOnBand(db, root, lena.id, buildExpenseInput());
    await setChecks(db, { items: refs([id]), check: "booked", on: true }, lena.id);
    const [before] = await listAllEntries(db);

    await setChecks(db, { items: refs([id]), check: "booked", on: true }, mara.id);
    const [after] = await listAllEntries(db);

    expect(after?.bookedAt).toStrictEqual(before?.bookedAt);
  });

  test("clears a check", async ({ db, root, insertUser }) => {
    const { id: treasurer } = await insertUser();
    const id = await addOnBand(db, root, treasurer, buildExpenseInput());
    await setChecks(db, { items: refs([id]), check: "booked", on: true }, treasurer);

    await setChecks(db, { items: refs([id]), check: "booked", on: false }, treasurer);
    const [entry] = await listAllEntries(db);

    expect(entry?.bookedAt).toBeNull();
  });

  test("settles band-account income and money a person holds, never a band-account expense", async ({
    db,
    root,
    insertUser,
  }) => {
    const [treasurer, lena] = [await insertUser(), await insertUser()];
    const income = await addOnBand(
      db,
      root,
      treasurer.id,
      buildLedgerEntryInput({ direction: "income", category: "fee" }),
    );
    const held = await addOnBand(db, root, treasurer.id, buildExpenseInput({ heldById: lena.id }));
    const band = await addOnBand(db, root, treasurer.id, buildExpenseInput({ heldById: null }));

    await setChecks(
      db,
      { items: refs([income, held, band]), check: "settled", on: true },
      treasurer.id,
    );
    const settled = new Map((await listAllEntries(db)).map((entry) => [entry.id, entry.settledAt]));

    expect(settled.get(income)).toBeInstanceOf(Date);
    expect(settled.get(held)).toBeInstanceOf(Date);
    expect(settled.get(band)).toBeNull();
  });

  test("ignores an unknown entry", async ({ db, insertUser }) => {
    const { id: treasurer } = await insertUser();

    const run = setChecks(
      db,
      { items: refs([fakeId("ledgerEntry")]), check: "filed", on: true },
      treasurer,
    );

    await expect(run).resolves.toBeUndefined();
  });
});
