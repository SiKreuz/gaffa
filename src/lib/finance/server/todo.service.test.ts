import { assert, describe, expect } from "vitest";

import type { UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { setChecks } from "./check.service";
import { addEntry } from "./ledger.service";
import { listAllEntries } from "./ledgerList.service";
import { listTodo } from "./todo.service";

async function finishOn(db: Db, by: UserId, finished: ReadonlyMap<string, string>) {
  const entries = await listAllEntries(db);
  await transaction(db, async (tx) => {
    for (const entry of entries) {
      const on = finished.get(entry.date);
      if (on !== undefined) {
        const at = Temporal.Instant.from(`${on}T10:00:00Z`);
        await tx.orm.LedgerEntry.where({ id: entry.id }).updateFirst({
          filedAt: at,
          filedById: by,
          bookedAt: at,
          bookedById: by,
        });
      }
    }
  });
}

describe("listTodo", () => {
  test("lists open entries, and with finished ones only those of the year", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const by = { actor: actor(treasurer) };
    const [open, doneNow, doneBefore] = [
      buildExpenseInput({ date: "2026-11-02" }),
      buildExpenseInput({ date: "2026-03-01" }),
      buildExpenseInput({ date: "2025-12-31" }),
    ];
    await Promise.all([open, doneNow, doneBefore].map((input) => addEntry(db, root, by, input)));
    await finishOn(
      db,
      treasurer,
      new Map([
        [doneNow.date, "2026-03-05"],
        [doneBefore.date, "2025-12-31"],
      ]),
    );

    const openOnly = await listTodo(db, { done: false });
    const withDone = await listTodo(db, { done: true, year: 2026 });

    expect(openOnly.map((entry) => entry.date)).toStrictEqual([open.date]);
    expect(withDone.map((entry) => entry.date).toSorted()).toStrictEqual([doneNow.date, open.date]);
  });

  test("shows an entry of last year that was finished this year", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const by = { actor: actor(treasurer) };
    const [finishedNow, finishedThen] = [
      buildExpenseInput({ date: "2025-12-20" }),
      buildExpenseInput({ date: "2025-12-21" }),
    ];
    await addEntry(db, root, by, finishedNow);
    await addEntry(db, root, by, finishedThen);
    await finishOn(
      db,
      treasurer,
      new Map([
        [finishedNow.date, "2026-01-08"],
        [finishedThen.date, "2025-12-30"],
      ]),
    );

    const withDone = await listTodo(db, { done: true, year: 2026 });

    expect(withDone.map((entry) => entry.date)).toStrictEqual([finishedNow.date]);
  });

  test("counts a check ticked after midnight on 1 January in Berlin to the new year", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    await addEntry(
      db,
      root,
      { actor: actor(treasurer) },
      buildExpenseInput({ date: "2025-12-20" }),
    );
    const [entry] = await listAllEntries(db);
    assert(entry);
    const at = Temporal.Instant.from("2025-12-31T23:30:00Z");
    await transaction(db, (tx) =>
      tx.orm.LedgerEntry.where({ id: entry.id }).updateFirst({
        filedAt: at,
        filedById: treasurer,
        bookedAt: at,
        bookedById: treasurer,
      }),
    );

    const withDone = await listTodo(db, { done: true, year: 2026 });

    expect(withDone.map((row) => row.id)).toStrictEqual([entry.id]);
  });

  test("keeps band-account income open until it is received", async ({ db, root, insertUser }) => {
    const { id: treasurer } = await insertUser();
    await addEntry(
      db,
      root,
      { actor: actor(treasurer) },
      buildExpenseInput({ direction: "income", category: "fee" }),
    );
    const [entry] = await listAllEntries(db);
    assert(entry);
    const items = [{ kind: "entry" as const, id: entry.id }];
    await setChecks(db, { items, check: "filed", on: true }, treasurer);
    await setChecks(db, { items, check: "booked", on: true }, treasurer);

    const before = await listTodo(db, { done: false });
    await setChecks(db, { items, check: "settled", on: true }, treasurer);
    const after = await listTodo(db, { done: false });

    expect(before).toHaveLength(1);
    expect(after).toStrictEqual([]);
  });

  test("names the tour of a tour's gig and of the tour's own entries, with its dates", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const [first, last] = [
      await insertGig({ date: "2026-10-01" }),
      await insertGig({ date: "2026-10-04" }),
    ];
    const tourId = await putOnTour(db, [first, last]);
    const by = actor(treasurer);
    await addEntry(db, root, { gigId: first.id, actor: by }, buildExpenseInput());
    await addEntry(db, root, { tourId, actor: by }, buildExpenseInput());

    const entries = await listTodo(db, { done: false });

    expect(entries.map((entry) => entry.tour)).toStrictEqual([
      expect.objectContaining({ id: tourId, start: "2026-10-01", end: "2026-10-04" }),
      expect.objectContaining({ id: tourId, start: "2026-10-01", end: "2026-10-04" }),
    ]);
  });

  test("dates a tour by its active gigs, not by requests or cancelled ones", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const gigs = [
      await insertGig({ date: "2026-09-28", status: "requested" }),
      await insertGig({ date: "2026-10-01", status: "confirmed" }),
      await insertGig({ date: "2026-10-04", status: "pending" }),
      await insertGig({ date: "2026-10-06", status: "cancelled" }),
    ];
    const tourId = await putOnTour(db, gigs);
    await addEntry(db, root, { tourId, actor: actor(treasurer) }, buildExpenseInput());

    const [entry] = await listTodo(db, { done: false });

    expect(entry?.tour).toMatchObject({ start: "2026-10-01", end: "2026-10-04" });
  });

  test("names no tour for a gig without one or the band", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const gig = await insertGig();
    const by = actor(treasurer);
    await addEntry(db, root, { gigId: gig.id, actor: by }, buildExpenseInput());
    await addEntry(db, root, { actor: by }, buildExpenseInput());

    const entries = await listTodo(db, { done: false });

    expect(entries.map((entry) => entry.tour)).toStrictEqual([null, null]);
  });
});
