import { assert, describe, expect } from "vitest";

import { ledgerEntryIdSchema } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import { actor, buildExpenseInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";

import { setChecks } from "./check.service";
import { addEntry, updateEntry } from "./ledger.service";
import { listAllEntries } from "./ledgerList.service";
import { listTodo } from "./todo.service";

describe("band-account expenses paid later", () => {
  test("keeps pay later on a band-account expense", async ({ db, root, insertUser }) => {
    const { id: treasurer } = await insertUser();

    await addEntry(db, root, { actor: actor(treasurer) }, buildExpenseInput({ payLater: true }));
    const [entry] = await listAllEntries(db);

    expect(entry?.payLater).toBe(true);
  });

  test("drops pay later on income and on an expense a person paid", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const by = { actor: actor(treasurer) };

    await addEntry(db, root, by, buildExpenseInput({ payLater: true, heldById: treasurer }));
    await addEntry(db, root, by, buildExpenseInput({ payLater: true, direction: "income" }));
    const entries = await listAllEntries(db);

    expect(entries.map((entry) => entry.payLater)).toStrictEqual([false, false]);
  });

  test("marks an entry already paid when an update ticks it off", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const by = { actor: actor(treasurer) };
    const input = buildExpenseInput({ payLater: true });
    await addEntry(db, root, by, input);
    const [entry] = await listAllEntries(db);
    assert(entry);

    await updateEntry(db, root, { ...by, id: entry.id }, { ...input, payLater: false });
    const [updated] = await listAllEntries(db);

    expect(updated?.payLater).toBe(false);
  });

  test("drops pay later when an update names a person who paid", async ({
    db,
    root,
    insertUser,
  }) => {
    const { id: treasurer } = await insertUser();
    const by = { actor: actor(treasurer) };
    const input = buildExpenseInput({ payLater: true });
    await addEntry(db, root, by, input);
    const [entry] = await listAllEntries(db);
    assert(entry);

    await updateEntry(db, root, { ...by, id: entry.id }, { ...input, heldById: treasurer });
    const [updated] = await listAllEntries(db);

    expect(updated?.payLater).toBe(false);
  });

  test("stays open until it is paid", async ({ db, root, insertUser }) => {
    const { id: treasurer } = await insertUser();
    await addEntry(db, root, { actor: actor(treasurer) }, buildExpenseInput({ payLater: true }));
    const [entry] = await listAllEntries(db);
    assert(entry);
    const items = [{ kind: "entry" as const, id: entry.id }];
    await setChecks(db, { items, check: "filed", on: true }, treasurer);
    await setChecks(db, { items, check: "booked", on: true }, treasurer);

    const before = await listTodo(db, { done: false });
    await setChecks(db, { items, check: "settled", on: true }, treasurer);
    const after = await listTodo(db, { done: false });

    expect(before.map((open) => open.id)).toStrictEqual([entry.id]);
    expect(after).toStrictEqual([]);
  });

  test("counts an entry stored without the flag as already paid", async ({ db }) => {
    const id = newId(ledgerEntryIdSchema);
    const { direction, category, amount, date } = buildExpenseInput();
    await transaction(db, (tx) =>
      tx.orm.LedgerEntry.create({ id, direction, category, amount, date: toDay(date) }),
    );

    const [entry] = await listAllEntries(db);

    expect(entry?.payLater).toBe(false);
  });
});
