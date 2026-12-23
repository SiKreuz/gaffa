import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { deleteGig } from "#lib/gig/server/gigDelete.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { listChecklistTemplate, updateChecklistTemplate } from "./checklist.service";
import {
  addChecklistItem,
  applyChecklistTemplate,
  getChecklist,
  toggleChecklistItem,
  updateChecklist,
} from "./gigChecklist.service";

async function addManualItem(db: Db, gigId: GigId) {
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
    const added = await addChecklistItem(db, fakeId("gig"), {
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
    expect(checklist.filter((item) => item.check === null)).toStrictEqual([
      { id: first.id, label, dueOffsetDays: 5, check: null, done: true, doneBy: user.name },
    ]);
  });

  test("keeps the payment and GEMA items the editor leaves out", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    await updateChecklist(db, id, { items: [] });
    const checks = (await getChecklist(db, id)).map((item) => item.check);

    expect(checks).toHaveLength(4);
    expect(checks).toStrictEqual(expect.arrayContaining(["invoice", "paid", "rentPaid", "gema"]));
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
    const updated = await updateChecklist(db, fakeId("gig"), { items: [] });

    expect(updated).toBe(false);
  });
});

describe("applying the template", () => {
  test("copies the template into a gig without items", async ({ db, insertGig }) => {
    const template = await listChecklistTemplate(db);
    await updateChecklistTemplate(db, { items: [] });
    const { id } = await insertGig();
    await updateChecklistTemplate(db, { items: template });

    const applied = await applyChecklistTemplate(db, id);
    const checklist = await getChecklist(db, id);

    expect(applied).toBe(true);
    expect(checklist).toHaveLength(template.length);
  });

  test("leaves a gig that already has items alone", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const before = await getChecklist(db, id);

    await applyChecklistTemplate(db, id);
    const after = await getChecklist(db, id);

    expect(after).toStrictEqual(before);
  });

  test("returns false for an unknown gig", async ({ db }) => {
    const applied = await applyChecklistTemplate(db, fakeId("gig"));

    expect(applied).toBe(false);
  });
});
