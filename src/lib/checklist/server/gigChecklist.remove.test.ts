import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect } from "vitest";

import type { ChecklistCheck } from "#lib/enums.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { addChecklistItem, getChecklist, removeChecklistItem } from "./gigChecklist.service";

async function itemFor(db: Db, gigId: GigId, check: ChecklistCheck) {
  const item = (await getChecklist(db, gigId)).find((candidate) => candidate.check === check);
  assert(item);
  return item;
}

const idsOf = async (db: Db, gigId: GigId) =>
  (await getChecklist(db, gigId)).map((item) => item.id);

describe("removing one item", () => {
  test("removes a derived item and keeps the others", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const before = await idsOf(db, id);
    const item = await itemFor(db, id, "travel");

    const result = await removeChecklistItem(db, id, item.id);

    expect(result).toBe("removed");
    expect(await idsOf(db, id)).toStrictEqual(before.filter((itemId) => itemId !== item.id));
  });

  test("keeps a linked item", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const item = await itemFor(db, id, "gema");

    const result = await removeChecklistItem(db, id, item.id);

    expect(result).toBe("linked");
    expect(await idsOf(db, id)).toContain(item.id);
  });

  test("leaves another gig's item alone", async ({ db, insertGig }) => {
    const [own, other] = [await insertGig(), await insertGig()];
    const label = faker.lorem.words();
    await addChecklistItem(db, other.id, { label, dueOffsetDays: null });
    const item = (await getChecklist(db, other.id)).find((candidate) => candidate.label === label);
    assert(item);

    const result = await removeChecklistItem(db, own.id, item.id);

    expect(result).toBe("gone");
    expect(await idsOf(db, other.id)).toContain(item.id);
  });

  test("answers gone for an unknown item", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const result = await removeChecklistItem(db, id, fakeId("checklistItem"));

    expect(result).toBe("gone");
  });
});
