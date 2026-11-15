import { faker } from "@faker-js/faker";
import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { deleteGig } from "#lib/gig/server/gigDelete.service.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { deleteUser } from "#lib/user/server/user.service.js";

import { listChecklistTemplate } from "./checklist.service";
import {
  addChecklistItem,
  applyChecklistTemplate,
  getChecklist,
  toggleChecklistItem,
  updateChecklist,
} from "./gigChecklist.service";

async function addManualItem(db: Db, gigId: string) {
  const label = faker.lorem.words();
  await addChecklistItem(db, gigId, { label, dueOffsetDays: -5 });
  return (await getChecklist(db, gigId)).find((item) => item.label === label);
}

describe("gig checklist", () => {
  test("gives a new gig the template's items, none of them done", async ({ db, insertGig }) => {
    const template = await listChecklistTemplate(db);
    const { id } = await insertGig();

    const checklist = await getChecklist(db, id);

    expect(
      checklist.map(({ label, dueOffsetDays, check, done, doneBy }) => ({
        label,
        dueOffsetDays,
        check,
        done,
        doneBy,
      })),
    ).toStrictEqual(
      template.map(({ label, dueOffsetDays, check }) => ({
        label,
        dueOffsetDays,
        check,
        done: false,
        doneBy: null,
      })),
    );
  });

  test("deletes the items with the gig", async ({ db, insertGig, root }) => {
    const { id } = await insertGig();

    await deleteGig(db, root, id);
    const checklist = await getChecklist(db, id);

    expect(checklist).toStrictEqual([]);
  });

  test("adds an item in order of its due date", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const label = faker.lorem.words();

    const added = await addChecklistItem(db, id, { label, dueOffsetDays: -2 });
    const checklist = await getChecklist(db, id);

    expect(added).toBe(true);
    const index = checklist.findIndex((item) => item.label === label);
    expect(checklist[index - 1]?.dueOffsetDays).toBe(-7);
    expect(checklist[index + 1]?.dueOffsetDays).toBe(1);
  });

  test("returns false when adding to an unknown gig", async ({ db }) => {
    const added = await addChecklistItem(db, faker.string.uuid(), {
      label: faker.lorem.words(),
      dueOffsetDays: null,
    });

    expect(added).toBe(false);
  });
});

describe("editing a gig checklist", () => {
  test("renames, moves and deletes items and keeps the done state", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const first = await addManualItem(db, id);
    assert(first);
    await toggleChecklistItem(db, { id: first.id, done: true, userId: user.id });
    const label = faker.lorem.words();

    const updated = await updateChecklist(db, id, {
      items: [{ id: first.id, label, dueOffsetDays: 5 }],
    });
    const checklist = await getChecklist(db, id);

    expect(updated).toBe(true);
    expect(checklist).toStrictEqual([
      { id: first.id, label, dueOffsetDays: 5, check: null, done: true, doneBy: user.name },
    ]);
  });

  test("rejects an item of another gig", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const other = await insertGig();
    const [foreign] = await getChecklist(db, other.id);
    assert(foreign);

    const updated = await updateChecklist(db, id, {
      items: [{ id: foreign.id, label: faker.lorem.words(), dueOffsetDays: null }],
    });

    expect(updated).toBe(false);
    expect(await getChecklist(db, other.id)).toContainEqual(foreign);
  });

  test("returns false for an unknown gig", async ({ db }) => {
    const updated = await updateChecklist(db, faker.string.uuid(), { items: [] });

    expect(updated).toBe(false);
  });
});

describe("applying the template", () => {
  test("copies the template into a gig without items", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateChecklist(db, id, { items: [] });

    const applied = await applyChecklistTemplate(db, id);
    const checklist = await getChecklist(db, id);

    expect(applied).toBe(true);
    expect(checklist).toHaveLength((await listChecklistTemplate(db)).length);
  });

  test("leaves a gig that already has items alone", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const before = await getChecklist(db, id);

    await applyChecklistTemplate(db, id);
    const after = await getChecklist(db, id);

    expect(after).toStrictEqual(before);
  });

  test("returns false for an unknown gig", async ({ db }) => {
    const applied = await applyChecklistTemplate(db, faker.string.uuid());

    expect(applied).toBe(false);
  });
});

describe("ticking", () => {
  test("ticks a manual item for the user and is idempotent", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const manual = await addManualItem(db, id);
    assert(manual);

    await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });
    const result = await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });
    const ticked = (await getChecklist(db, id)).find((item) => item.id === manual.id);

    expect(result).toBe("toggled");
    expect(ticked).toMatchObject({ done: true, doneBy: user.name });
  });

  test("unticks a manual item", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const manual = await addManualItem(db, id);
    assert(manual);
    await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });

    await toggleChecklistItem(db, { id: manual.id, done: false, userId: user.id });
    const unticked = (await getChecklist(db, id)).find((item) => item.id === manual.id);

    expect(unticked).toMatchObject({ done: false, doneBy: null });
  });

  test("forgets who ticked an item when the user is deleted", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const admin = await insertUser();
    const user = await insertUser();
    const manual = await addManualItem(db, id);
    assert(manual);
    await toggleChecklistItem(db, { id: manual.id, done: true, userId: user.id });

    await deleteUser(db, admin.id, user.id);
    const ticked = (await getChecklist(db, id)).find((item) => item.id === manual.id);

    expect(ticked).toMatchObject({ done: true, doneBy: null });
  });

  test.for([
    { check: "rentPaid", done: true, expected: { deal: { invoiceStatus: "paid" } } },
    { check: "invoice", done: true, expected: { deal: { invoiceStatus: "invoiced" } } },
    { check: "invoice", done: false, expected: { deal: { invoiceStatus: "open" } } },
    { check: "gema", done: true, expected: { deal: { gemaReported: true } } },
  ] as const)(
    "writes the gig field when $check is set to $done",
    async ({ check, done, expected }, { db, insertGig, insertUser }) => {
      const { id } = await insertGig();
      const user = await insertUser();
      const item = (await getChecklist(db, id)).find((entry) => entry.check === check);
      assert(item);

      const result = await toggleChecklistItem(db, { id: item.id, done, userId: user.id });
      const gig = await getGig(db, id);

      expect(result).toBe("toggled");
      expect(gig).toMatchObject(expected);
    },
  );

  test("refuses to tick a derived item", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const travel = (await getChecklist(db, id)).find((item) => item.check === "travel");
    assert(travel);

    const result = await toggleChecklistItem(db, { id: travel.id, done: true, userId: user.id });

    expect(result).toBe("notTickable");
  });

  test("reports an unknown item", async ({ db, insertUser }) => {
    const user = await insertUser();

    const result = await toggleChecklistItem(db, {
      id: faker.string.uuid(),
      done: true,
      userId: user.id,
    });

    expect(result).toBe("notFound");
  });
});
