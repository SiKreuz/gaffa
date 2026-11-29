import { describe, expect } from "vitest";

import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { updateBasics, updateTimetable } from "./gig.service";
import { linkContact, unlinkContact } from "./gigContact.service";
import { deleteGig } from "./gigDelete.service";
import { updateLineup } from "./lineup.service";

const writes: { name: string; write: (db: Db, id: GigId) => Promise<boolean | string> }[] = [
  {
    name: "updateBasics",
    write: async (db, id) => (await updateBasics(db, id, buildGigBasicsInput())) !== "notFound",
  },
  { name: "updateTimetable", write: (db, id) => updateTimetable(db, id, []) },
  { name: "updateLineup", write: (db, id) => updateLineup(db, id, []) },
];

describe("gig writes for unknown ids", () => {
  test.for(writes)("$name returns false for an unknown gig", async ({ write }, { db }) => {
    const found = await write(db, fakeId("gig"));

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

    const found = await linkContact(db, fakeId("gig"), { contactId: contact.id, roles: [] });

    expect(found).toBe(false);
  });

  test("links no unknown contact", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = await linkContact(db, id, { contactId: fakeId("contact"), roles: [] });

    expect(found).toBe(false);
  });

  test("ignores a delete of an unknown gig", async ({ db, root }) => {
    const deleted = deleteGig(db, root, fakeId("gig"));

    await expect(deleted).resolves.toBe("deleted");
  });

  test("ignores an unlink of a contact that is not linked", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const unlinked = unlinkContact(db, id, fakeId("contact"));

    await expect(unlinked).resolves.toBeUndefined();
  });
});
