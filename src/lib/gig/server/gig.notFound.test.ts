import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import type { Db } from "#lib/server/db.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { updateBasics, updateTimetable } from "./gig.service";
import { linkContact, unlinkContact } from "./gigContact.service";
import { deleteGig } from "./gigDelete.service";
import { updateLineup } from "./lineup.service";

const writes: { name: string; write: (db: Db, id: string) => Promise<boolean | string> }[] = [
  { name: "updateBasics", write: (db, id) => updateBasics(db, id, buildGigBasicsInput()) },
  { name: "updateTimetable", write: (db, id) => updateTimetable(db, id, []) },
  { name: "updateLineup", write: (db, id) => updateLineup(db, id, []) },
];

describe("gig writes for unknown ids", () => {
  test.for(writes)("$name returns false for an unknown gig", async ({ write }, { db }) => {
    const found = await write(db, faker.string.uuid());

    expect(found).toBe(false);
  });

  test.for(writes)(
    "$name returns true for an existing gig",
    async ({ write }, { db, insertGig }) => {
      const { id } = await insertGig();

      const found = await write(db, id);

      expect(found).toBe(true);
    },
  );

  test("links no contact to an unknown gig", async ({ db, insertContact }) => {
    const contact = await insertContact();

    const found = await linkContact(db, faker.string.uuid(), { contactId: contact.id, roles: [] });

    expect(found).toBe(false);
  });

  test("links no unknown contact", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = await linkContact(db, id, { contactId: faker.string.uuid(), roles: [] });

    expect(found).toBe(false);
  });

  test("ignores a delete of an unknown gig", async ({ db, root }) => {
    const deleted = deleteGig(db, root, faker.string.uuid());

    await expect(deleted).resolves.toBeUndefined();
  });

  test("ignores an unlink of a contact that is not linked", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const unlinked = unlinkContact(db, id, faker.string.uuid());

    await expect(unlinked).resolves.toBeUndefined();
  });
});
