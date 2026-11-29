import { assert, describe, expect } from "vitest";

import { buildLedgerEntryInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  addGigEntry,
  deleteGigEntry,
  hasLedgerEntries,
  listGigEntries,
  updateGigEntry,
} from "./ledger.service";

describe("ledger service", () => {
  test("adds an entry to a gig and lists it", async ({ db, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    const input = buildLedgerEntryInput({ amount: 96.4 });

    const added = await addGigEntry(db, { gigId, createdById: userId }, input);
    const entries = await listGigEntries(db, gigId);

    expect(added).toBe(true);
    expect(entries.map(({ id: _id, ...entry }) => entry)).toStrictEqual([input]);
  });

  test("lists a gig's entries by date, oldest first", async ({ db, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    const by = { gigId, createdById: userId };
    await addGigEntry(db, by, buildLedgerEntryInput({ date: "2026-11-16" }));
    await addGigEntry(db, by, buildLedgerEntryInput({ date: "2026-11-14" }));

    const entries = await listGigEntries(db, gigId);

    expect(entries.map((entry) => entry.date)).toStrictEqual(["2026-11-14", "2026-11-16"]);
  });

  test("keeps the entries of other gigs apart", async ({ db, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: otherId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, { gigId: otherId, createdById: userId }, buildLedgerEntryInput());

    const entries = await listGigEntries(db, gigId);

    expect(entries).toStrictEqual([]);
  });

  test("refuses an entry on an unknown gig", async ({ db, insertUser }) => {
    const { id: userId } = await insertUser();

    const added = await addGigEntry(
      db,
      { gigId: fakeId("gig"), createdById: userId },
      buildLedgerEntryInput(),
    );

    expect(added).toBe(false);
  });

  test("updates an entry and keeps its id", async ({ db, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, { gigId, createdById: userId }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);
    const changed = buildLedgerEntryInput({ amount: 12.34 });

    const updated = await updateGigEntry(db, { gigId, id: entry.id }, changed);
    const entries = await listGigEntries(db, gigId);

    expect(updated).toBe(true);
    expect(entries).toStrictEqual([{ id: entry.id, ...changed }]);
  });

  test("updates no entry of another gig", async ({ db, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: otherId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, { gigId: otherId, createdById: userId }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, otherId);
    assert(entry);

    const updated = await updateGigEntry(db, { gigId, id: entry.id }, buildLedgerEntryInput());

    expect(updated).toBe(false);
    expect(await listGigEntries(db, otherId)).toStrictEqual([entry]);
  });

  test("deletes an entry, and a second delete does nothing", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, { gigId, createdById: userId }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, gigId);
    assert(entry);

    await deleteGigEntry(db, { gigId, id: entry.id });
    await deleteGigEntry(db, { gigId, id: entry.id });

    expect(await listGigEntries(db, gigId)).toStrictEqual([]);
  });

  test("deletes no entry of another gig", async ({ db, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: otherId } = await insertGig();
    const { id: userId } = await insertUser();
    await addGigEntry(db, { gigId: otherId, createdById: userId }, buildLedgerEntryInput());
    const [entry] = await listGigEntries(db, otherId);
    assert(entry);

    await deleteGigEntry(db, { gigId, id: entry.id });

    expect(await listGigEntries(db, otherId)).toHaveLength(1);
  });

  test("tells whether a gig has entries", async ({ db, insertGig, insertUser }) => {
    const { id: gigId } = await insertGig();
    const { id: userId } = await insertUser();
    const before = await hasLedgerEntries(db, gigId);
    await addGigEntry(db, { gigId, createdById: userId }, buildLedgerEntryInput());

    const after = await hasLedgerEntries(db, gigId);

    expect([before, after]).toStrictEqual([false, true]);
  });
});
