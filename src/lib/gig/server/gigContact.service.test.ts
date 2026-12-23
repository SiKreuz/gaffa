import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { unassignContact } from "#lib/contact/server/contact.service.js";
import { contactRoles } from "#lib/enums.js";
import type { ContactRole } from "#lib/enums.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { getGig, updateBasics } from "./gig.service";
import { linkContact, unlinkContact } from "./gigContact.service";

describe("gig contacts", () => {
  test("links and unlinks contacts", async ({ db, insertGig, insertContact }) => {
    const contact = await insertContact();
    const { id } = await insertGig({ venueId: contact.venueId });
    const roles: ContactRole[] = ["booker", "tech"];
    await linkContact(db, id, { contactId: contact.id, roles: ["onSite"] });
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
    const roles = [faker.helpers.arrayElement(contactRoles)];
    await linkContact(db, id, { contactId: zoe.id, roles });
    await linkContact(db, id, { contactId: anna.id, roles: [] });
    const summary = ({
      id: contactId,
      owners,
      name,
      phone,
      email,
      roles: defaults,
    }: typeof zoe) => ({
      id: contactId,
      owners,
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

describe("venue contacts on a gig", () => {
  test("links the venue's contacts with their roles to a new gig", async ({
    db,
    insertContact,
    insertGig,
  }) => {
    const contact = await insertContact({ roles: ["booker", "tech"] });

    const { id } = await insertGig({ venueId: contact.venueId });
    const gig = await getGig(db, id);

    expect(gig?.contacts).toMatchObject([
      { roles: ["booker", "tech"], contact: { id: contact.id } },
    ]);
  });

  test("links no contacts to a gig without a venue", async ({ db, insertContact, insertGig }) => {
    await insertContact();

    const { id } = await insertGig({ venueId: null });
    const gig = await getGig(db, id);

    expect(gig?.contacts).toStrictEqual([]);
  });

  test("replaces the contacts when the venue changes", async ({
    db,
    insertVenue,
    insertContact,
    insertGig,
  }) => {
    const [first, second] = [await insertVenue(), await insertVenue()];
    await insertContact({ venueId: first.id });
    const next = await insertContact({ venueId: second.id, roles: ["tech"] });
    const { id } = await insertGig({ venueId: first.id });

    await updateBasics(db, id, buildGigBasicsInput({ venueId: second.id }));
    const gig = await getGig(db, id);

    expect(gig?.contacts).toMatchObject([{ roles: ["tech"], contact: { id: next.id } }]);
  });

  test("removes the contacts when the venue is cleared", async ({
    db,
    insertContact,
    insertGig,
  }) => {
    const contact = await insertContact();
    const { id } = await insertGig({ venueId: contact.venueId });

    await updateBasics(db, id, buildGigBasicsInput({ venueId: null }));
    const gig = await getGig(db, id);

    expect(gig?.contacts).toStrictEqual([]);
  });

  test("keeps the gig's own changes when the venue stays", async ({
    db,
    insertContact,
    insertGig,
  }) => {
    const kept = await insertContact();
    const removed = await insertContact({ venueId: kept.venueId });
    const { id } = await insertGig({ venueId: kept.venueId });
    await linkContact(db, id, { contactId: kept.id, roles: ["onSite"] });
    await unlinkContact(db, id, removed.id);

    await updateBasics(db, id, buildGigBasicsInput({ venueId: kept.venueId }));
    const gig = await getGig(db, id);

    expect(gig?.contacts).toMatchObject([{ roles: ["onSite"], contact: { id: kept.id } }]);
  });
});

describe("gig contacts left by their owner", () => {
  test("keep their roles editable after the venue drops them", async ({
    db,
    insertVenue,
    insertGig,
    insertContact,
  }) => {
    const venue = await insertVenue();
    const contact = await insertContact({ venueId: venue.id });
    const { id } = await insertGig({ venueId: venue.id });
    await unassignContact(db, { owner: { kind: "venue", id: venue.id }, contactId: contact.id });

    const saved = await linkContact(db, id, { contactId: contact.id, roles: ["tech"] });
    const gig = await getGig(db, id);

    expect(saved).toBe(true);
    expect(gig?.contacts.map((link) => link.roles)).toStrictEqual([["tech"]]);
  });

  test("bring at most one booker to a gig", async ({
    db,
    insertVenue,
    insertGig,
    insertContact,
  }) => {
    const venue = await insertVenue();
    await insertContact({ venueId: venue.id, roles: ["booker"] });
    await insertContact({ venueId: venue.id, roles: ["booker"] });

    const { id } = await insertGig({ venueId: venue.id });
    const gig = await getGig(db, id);

    expect(gig?.contacts.filter((link) => link.roles.includes("booker"))).toHaveLength(1);
  });
});
