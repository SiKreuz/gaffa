import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import { addChecklistItem, getChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import type { ChecklistCheck } from "#lib/enums.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

const call = (db: Db, name: string, args: object) => callAs(db, ["booking"], name, args);

async function itemFor(db: Db, gigId: GigId, check: ChecklistCheck) {
  const item = (await getChecklist(db, gigId)).find((candidate) => candidate.check === check);
  assert(item);
  return item;
}

async function addManualItem(db: Db, gigId: GigId) {
  const label = faker.lorem.words();
  await addChecklistItem(db, gigId, { label, dueOffsetDays: -5 });
  const item = (await getChecklist(db, gigId)).find((candidate) => candidate.label === label);
  assert(item);
  return item;
}

describe("checklist tools", () => {
  test("marks GEMA as reported", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await call(db, "set_gema_reported", { gigId: id, reported: true });

    assert(saved.ok);

    expect((await getGig(db, id))?.deal.gemaReported).toBe(true);
  });

  test("refuses GEMA for an unknown gig", async ({ db }) => {
    const saved = await call(db, "set_gema_reported", { gigId: fakeId("gig"), reported: true });

    expect(saved).toStrictEqual({ ok: false, error: "Gig not found." });
  });

  test("ticks a manual item", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const item = await addManualItem(db, id);

    const saved = await call(db, "toggle_checklist_item", { gigId: id, id: item.id, done: true });

    assert(saved.ok);

    expect((await getChecklist(db, id)).find(({ id: itemId }) => itemId === item.id)?.done).toBe(
      true,
    );
  });

  test("points a derived item to its section", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const item = await itemFor(db, id, "accommodation");

    const saved = await call(db, "toggle_checklist_item", { gigId: id, id: item.id, done: true });

    assert(!saved.ok);

    expect(saved.error).toContain("accommodation");
  });

  test("dismisses a derived item that doesn't apply", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const item = await itemFor(db, id, "travel");

    const removed = await call(db, "delete_checklist_item", { gigId: id, id: item.id });

    assert(removed.ok);

    expect(removed.data).toMatchObject({ deleted: { id: item.id, label: item.label } });
    expect((await getChecklist(db, id)).map(({ id: itemId }) => itemId)).not.toContain(item.id);
  });

  test("refuses to delete a linked item", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const item = await itemFor(db, id, "gema");

    const removed = await call(db, "delete_checklist_item", { gigId: id, id: item.id });

    assert(!removed.ok);

    expect((await getChecklist(db, id)).map(({ id: itemId }) => itemId)).toContain(item.id);
  });

  test("answers an item that is already gone", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const itemId = fakeId("checklistItem");

    const removed = await call(db, "delete_checklist_item", { gigId: id, id: itemId });

    expect(removed).toStrictEqual({ ok: true, data: { alreadyGone: itemId } });
  });
});
