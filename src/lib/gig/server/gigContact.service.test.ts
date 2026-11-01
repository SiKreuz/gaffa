import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import { getGig } from "./gig.service";
import { linkContact, unlinkContact } from "./gigContact.service";

describe("gig contacts", () => {
  test("links and unlinks contacts", async ({ db, insertGig, insertContact }) => {
    const contact = await insertContact();
    const { id } = await insertGig({ venueId: contact.venueId });
    const roles = ["Booker", "Technik"];
    await linkContact(db, id, { contactId: contact.id, roles: [faker.person.jobTitle()] });
    await linkContact(db, id, { contactId: contact.id, roles });

    expect((await getGig(db, id))?.contacts).toMatchObject([
      { roles, contact: { name: contact.name } },
    ]);
    await unlinkContact(db, id, contact.id);
    expect((await getGig(db, id))?.contacts).toStrictEqual([]);
  });

  test("loads linked contacts by name as DTOs", async ({
    db,
    insertVenue,
    insertGig,
    insertContact,
  }) => {
    const venue = await insertVenue();
    const { id } = await insertGig({ venueId: venue.id });
    const zoe = await insertContact({ name: "zoe", venueId: venue.id });
    const anna = await insertContact({ name: "Anna", venueId: venue.id });
    const roles = [faker.person.jobTitle()];
    await linkContact(db, id, { contactId: zoe.id, roles });
    await linkContact(db, id, { contactId: anna.id, roles: [] });
    const summary = ({
      id: contactId,
      venueId,
      name,
      phone,
      email,
      roles: defaults,
    }: typeof zoe) => ({
      id: contactId,
      venueId,
      name,
      phone,
      email,
      roles: defaults,
    });

    const gig = await getGig(db, id);

    expect(gig?.contacts).toStrictEqual([
      { roles: [], contact: summary(anna) },
      { roles, contact: summary(zoe) },
    ]);
  });

  test("links no contact of another venue", async ({
    db,
    insertGig,
    insertVenue,
    insertContact,
  }) => {
    const { id } = await insertGig({ venueId: (await insertVenue()).id });
    const contact = await insertContact();

    const found = await linkContact(db, id, { contactId: contact.id, roles: [] });

    expect(found).toBe(false);
  });
});
