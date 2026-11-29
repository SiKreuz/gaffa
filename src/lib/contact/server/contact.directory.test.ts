import { describe, expect } from "vitest";

import { linkContact } from "#lib/gig/server/gigContact.service.js";
import { insertAct } from "#lib/server/actTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { assignContact, getContactDetail, listContactDirectory } from "./contact.service";

describe("contact directory", () => {
  test("lists every contact with the names of its owners", async ({
    db,
    insertVenue,
    insertContact,
  }) => {
    const venue = await insertVenue();
    const act = await insertAct(db);
    const zoe = await insertContact({ name: "zoe", venueId: venue.id });
    await assignContact(db, { owner: { kind: "act", id: act.id }, contactId: zoe.id });
    const anna = await insertContact({ name: "Anna", venueId: venue.id });

    const contacts = await listContactDirectory(db);

    expect(contacts.map(({ id, assignments }) => ({ id, assignments }))).toStrictEqual([
      { id: anna.id, assignments: [{ kind: "venue", id: venue.id, name: venue.name }] },
      {
        id: zoe.id,
        assignments: [
          { kind: "venue", id: venue.id, name: venue.name },
          { kind: "act", id: act.id, name: act.name },
        ],
      },
    ]);
  });

  test("returns a contact with its owners and gigs, latest first", async ({
    db,
    insertContact,
    insertGig,
  }) => {
    const { id, venueId, venueId: _venueId, owners: _owners, ...input } = await insertContact();
    const earlier = await insertGig({ venueId, date: "2027-03-01" });
    const later = await insertGig({ venueId, date: "2027-05-01" });
    await linkContact(db, earlier.id, { contactId: id, roles: [] });

    const contact = await getContactDetail(db, id);

    expect(contact?.notes).toBe(input.notes);
    expect(contact?.assignments.map((owner) => owner.id)).toStrictEqual([venueId]);
    expect(contact?.gigs.map((gig) => gig.id)).toStrictEqual([later.id, earlier.id]);
  });

  test("returns undefined for an unknown contact", async ({ db }) => {
    const contact = await getContactDetail(db, fakeId("contact"));

    expect(contact).toBeUndefined();
  });
});
