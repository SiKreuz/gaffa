import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";
import { z } from "zod";

import { addEntry } from "#lib/finance/server/ledger.service.js";
import { listAllEntries } from "#lib/finance/server/ledgerList.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { actor, buildExpenseInput, settleEntry } from "#lib/server/financeTesting.js";
import { callAs, insertMember, toolContext } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";

import { tools } from "./tools";

const named = (name: string) => {
  const found = tools.find((candidate) => candidate.name === name);
  assert(found);
  return found;
};

const listedEntries = z.array(z.object({ id: z.string(), amount: z.number(), note: z.string() }));

const listedPeople = z.array(z.object({ id: z.string(), name: z.string(), crew: z.boolean() }));

describe("people", () => {
  test("lists the crew, also an engineer without an account, next to the members", async ({
    db,
    insertCrew,
  }) => {
    const member = await insertMember(db);
    const crew = await insertCrew();
    const withoutAccount = await createCrewWithoutAccount(db);

    const listed = await named("list_members").call({}, toolContext(db, member));

    assert(listed.ok);

    expect(listedPeople.parse(listed.data)).toStrictEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: member.id, crew: false }),
        expect.objectContaining({ id: crew.id, crew: true }),
        expect.objectContaining({ id: withoutAccount, crew: true }),
      ]),
    );
  });
});

describe("answers", () => {
  test("lets a member answer for themselves", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed" });
    const viewer = await insertMember(db);

    const saved = await named("set_answer").call(
      { gigId: id, userId: viewer.id, answer: "yes" },
      toolContext(db, viewer),
    );

    assert(saved.ok);

    expect((await getGig(db, id))?.rsvps).toMatchObject([{ userId: viewer.id, answer: "yes" }]);
  });

  test("lets only booking answer for someone else", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed" });
    const viewer = await insertMember(db);
    const other = await insertMember(db);
    const booking = await insertMember(db, ["booking"]);
    const answer = { gigId: id, userId: other.id, answer: "yes" };

    const asViewer = await named("set_answer").call(answer, toolContext(db, viewer));
    const asBooking = await named("set_answer").call(answer, toolContext(db, booking));

    expect(asViewer.ok).toBe(false);
    expect(asBooking.ok).toBe(true);
  });
});

describe("ledger entries", () => {
  test("lets finance book an income on a gig and change it", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const finance = await insertMember(db, ["finance"]);
    const context = toolContext(db, finance);
    const amount = faker.number.int({ min: 100, max: 900 });
    await named("add_ledger_entry").call(
      {
        target: { scope: "gig", gigId },
        direction: "income",
        category: "fee",
        amount,
        date: "2018-05-12",
      },
      context,
    );
    const listed = await named("list_ledger_entries").call({ gigId }, context);
    assert(listed.ok);
    const [entry] = listedEntries.parse(listed.data);
    assert(entry);
    const note = faker.lorem.words(3);

    await named("update_ledger_entry").call({ id: entry.id, note }, context);

    const after = await named("list_ledger_entries").call({ gigId }, context);
    assert(after.ok);

    expect(listedEntries.parse(after.data)).toMatchObject([{ id: entry.id, amount, note }]);
  });

  test("refuses a viewer booking an income for the band account", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const viewer = await insertMember(db);

    const saved = await named("add_ledger_entry").call(
      {
        target: { scope: "gig", gigId },
        direction: "income",
        category: "fee",
        amount: 100,
        date: "2018-05-12",
      },
      toolContext(db, viewer),
    );

    expect(saved.ok).toBe(false);
  });

  test("lets finance book an expense the engineer without an account paid", async ({
    db,
    insertGig,
  }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const engineer = await createCrewWithoutAccount(db);
    const finance = await insertMember(db, ["finance"]);
    const context = toolContext(db, finance);

    const saved = await named("add_ledger_entry").call(
      {
        target: { scope: "gig", gigId },
        direction: "expense",
        category: "travel",
        amount: 40,
        date: "2018-05-12",
        heldById: engineer,
      },
      context,
    );

    assert(saved.ok);
    const listed = await named("list_ledger_entries").call({ gigId }, context);
    assert(listed.ok);

    expect(listed.data).toMatchObject([{ heldById: engineer, amount: 40 }]);
  });

  test("books a band-account expense to pay later and keeps it on an update", async ({
    db,
    insertGig,
  }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const context = toolContext(db, await insertMember(db, ["finance"]));
    const target = { scope: "gig", gigId } as const;
    const expense = { direction: "expense", category: "support", amount: 150, date: "2018-05-12" };

    await named("add_ledger_entry").call({ target, ...expense, payLater: true }, context);
    const [entry] = await listAllEntries(db);
    assert(entry);
    await named("update_ledger_entry").call({ id: entry.id, note: "Rechnung" }, context);
    const listed = await named("list_ledger_entries").call({ gigId }, context);

    assert(listed.ok);

    expect(listed.data).toMatchObject([{ payLater: true, note: "Rechnung" }]);
  });
});

describe("deleting ledger entries", () => {
  test("lets a member delete their own open expense", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const viewer = await insertMember(db);
    const input = buildExpenseInput({ heldById: viewer.id });
    await addEntry(db, "", { actor: actor(viewer.id, "own"), gigId }, input);
    const [entry] = await listAllEntries(db);
    assert(entry);

    const deleted = await named("delete_ledger_entry").call(
      { id: entry.id },
      toolContext(db, viewer),
    );

    assert(deleted.ok);

    expect(deleted.data).toMatchObject({ deleted: { id: entry.id, amount: input.amount } });
    expect(await listAllEntries(db)).toStrictEqual([]);
  });

  test("refuses a viewer deleting someone else's entry", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const finance = await insertMember(db, ["finance"]);
    await addEntry(db, "", { actor: actor(finance.id), gigId }, buildExpenseInput());
    const [entry] = await listAllEntries(db);
    assert(entry);

    const deleted = await callAs(db, [], "delete_ledger_entry", { id: entry.id });

    expect(deleted.ok).toBe(false);
    expect(await listAllEntries(db)).toHaveLength(1);
  });

  test("lets finance delete someone else's open entry", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const viewer = await insertMember(db);
    const expense = buildExpenseInput({ heldById: viewer.id });
    await addEntry(db, "", { actor: actor(viewer.id, "own"), gigId }, expense);
    const [entry] = await listAllEntries(db);
    assert(entry);

    const deleted = await callAs(db, ["finance"], "delete_ledger_entry", { id: entry.id });

    expect(deleted.ok).toBe(true);
    expect(await listAllEntries(db)).toStrictEqual([]);
  });

  test("refuses deleting a settled entry", async ({ db, insertGig }) => {
    const { id: gigId } = await insertGig({ status: "confirmed" });
    const finance = await insertMember(db, ["finance"]);
    const expense = buildExpenseInput({ heldById: finance.id });
    await addEntry(db, "", { actor: actor(finance.id), gigId }, expense);
    const [entry] = await listAllEntries(db);
    assert(entry);
    await settleEntry(db, entry.id, finance.id);

    const deleted = await callAs(db, ["finance"], "delete_ledger_entry", { id: entry.id });

    expect(deleted.ok).toBe(false);
    expect(await listAllEntries(db)).toHaveLength(1);
  });
});
