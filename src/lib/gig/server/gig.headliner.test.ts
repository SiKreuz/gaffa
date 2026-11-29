import { describe, expect } from "vitest";

import { getAct } from "#lib/act/server/act.service.js";
import { assignContact } from "#lib/contact/server/contact.service.js";
import type { ActId } from "#lib/ids.js";
import { insertAct, insertActContact } from "#lib/server/actTesting.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import type { GigDetail } from "../gig.types";
import { getGig, updateBasics } from "./gig.service";
import { linkContact, listGigContactChoices } from "./gigContact.service";

const rolesOf = (gig: GigDetail | undefined) =>
  Object.fromEntries((gig?.contacts ?? []).map((link) => [link.contact.id, link.roles]));

const support = (headlinerId: ActId | null, overrides = {}) =>
  buildGigBasicsInput({ type: "support", headlinerId, ...overrides });

describe("a gig's headliner", () => {
  test("stores the headliner of a support gig", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const act = await insertAct(db);

    await updateBasics(db, id, support(act.id));
    const gig = await getGig(db, id);

    expect(gig?.basics.headlinerId).toBe(act.id);
    expect(gig?.headliner).toStrictEqual({ id: act.id, name: act.name });
  });

  test("starts without a headliner", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const gig = await getGig(db, id);

    expect(gig?.headliner).toBeNull();
  });

  test("drops the headliner when the gig is no support gig", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const act = await insertAct(db);
    await updateBasics(db, id, support(act.id));

    await updateBasics(db, id, buildGigBasicsInput({ type: "club", headlinerId: act.id }));
    const gig = await getGig(db, id);

    expect(gig?.basics.headlinerId).toBeNull();
  });

  test("saves the basics without a headliner deleted meanwhile", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = await updateBasics(db, id, support(fakeId("act")));
    const gig = await getGig(db, id);

    expect(found).toBe("saved");
    expect(gig?.basics.headlinerId).toBeNull();
  });

  test("lists the gig on the act's page, latest first", async ({ db, insertGig, insertVenue }) => {
    const act = await insertAct(db);
    const venue = await insertVenue();
    const early = await insertGig({ date: "2027-03-12" });
    const late = await insertGig({ date: "2027-03-13", venueId: venue.id });
    await updateBasics(db, early.id, support(act.id, { date: early.date }));
    await updateBasics(db, late.id, support(act.id, { date: late.date, venueId: venue.id }));

    const detail = await getAct(db, act.id);

    expect(detail?.headlined).toMatchObject([
      { id: late.id, date: late.date, venue: { name: venue.name, city: venue.city } },
      { id: early.id, date: early.date, venue: null },
    ]);
  });
});

describe("headliner contacts on a gig", () => {
  test("links the headliner's contacts next to the venue's", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const venueContact = await insertContact({ roles: ["tech"] });
    const actContact = await insertActContact(db, { roles: ["booker"] });
    const { id } = await insertGig({ venueId: venueContact.venueId });

    await updateBasics(db, id, support(actContact.actId, { venueId: venueContact.venueId }));
    const gig = await getGig(db, id);

    expect(gig?.contacts.map((link) => link.contact.id).toSorted()).toStrictEqual(
      [venueContact.id, actContact.id].toSorted(),
    );
    expect(gig?.contacts.find((link) => link.contact.id === actContact.id)?.roles).toStrictEqual([
      "booker",
    ]);
  });

  test("keeps the headliner's contacts when the venue changes", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const actContact = await insertActContact(db);
    const { id } = await insertGig();
    await updateBasics(db, id, support(actContact.actId));
    const venueContact = await insertContact();

    await updateBasics(db, id, support(actContact.actId, { venueId: venueContact.venueId }));
    await updateBasics(db, id, support(actContact.actId, { venueId: null }));
    const gig = await getGig(db, id);

    expect(gig?.contacts.map((link) => link.contact.id)).toStrictEqual([actContact.id]);
  });

  test("keeps a contact of the venue and the headliner when the venue goes", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const shared = await insertContact();
    const act = await insertAct(db);
    await assignContact(db, { owner: { kind: "act", id: act.id }, contactId: shared.id });
    const { id } = await insertGig();
    await updateBasics(db, id, support(act.id, { venueId: shared.venueId }));

    await updateBasics(db, id, support(act.id, { venueId: null }));
    const gig = await getGig(db, id);

    expect(gig?.contacts.map((link) => link.contact.id)).toStrictEqual([shared.id]);
  });

  test("offers a contact of the venue and the headliner once", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const shared = await insertContact();
    const act = await insertAct(db);
    await assignContact(db, { owner: { kind: "act", id: act.id }, contactId: shared.id });
    const { id } = await insertGig();
    await updateBasics(db, id, support(act.id, { venueId: shared.venueId }));

    const choices = await listGigContactChoices(db, {
      venueId: shared.venueId,
      headlinerId: act.id,
      festivalId: null,
    });
    const gig = await getGig(db, id);

    expect(choices.map((contact) => contact.id)).toStrictEqual([shared.id]);
    expect(gig?.contacts.map((link) => link.contact.id)).toStrictEqual([shared.id]);
  });

  test("removes only the headliner's contacts when the headliner goes", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const venueContact = await insertContact();
    const actContact = await insertActContact(db);
    const { id } = await insertGig({ venueId: venueContact.venueId });
    await updateBasics(db, id, support(actContact.actId, { venueId: venueContact.venueId }));

    await updateBasics(db, id, support(null, { venueId: venueContact.venueId }));
    const gig = await getGig(db, id);

    expect(gig?.contacts.map((link) => link.contact.id)).toStrictEqual([venueContact.id]);
  });

  test("keeps the one booker when the venue's contacts join a band's", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const asked = await insertActContact(db, { roles: ["booker"] });
    const { id } = await insertGig();
    await updateBasics(db, id, support(asked.actId));
    const atVenue = await insertContact({ roles: ["booker", "tech"] });

    await updateBasics(db, id, support(asked.actId, { venueId: atVenue.venueId }));
    const gig = await getGig(db, id);

    expect(rolesOf(gig)).toStrictEqual({ [asked.id]: ["booker"], [atVenue.id]: ["tech"] });
  });

  test("keeps the venue's booker when a headliner's contacts join", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const atVenue = await insertContact({ roles: ["booker"] });
    const withBand = await insertActContact(db, { roles: ["booker", "onSite"] });
    const { id } = await insertGig({ venueId: atVenue.venueId });

    await updateBasics(db, id, support(withBand.actId, { venueId: atVenue.venueId }));
    const gig = await getGig(db, id);

    expect(rolesOf(gig)).toStrictEqual({ [atVenue.id]: ["booker"], [withBand.id]: ["onSite"] });
  });

  test("offers the contacts of the venue and of the headliner, by name", async ({
    db,
    insertContact,
  }) => {
    const atVenue = await insertContact({ name: "Zoe" });
    const withHeadliner = await insertActContact(db, { name: "Anna" });
    await insertContact();

    const choices = await listGigContactChoices(db, {
      venueId: atVenue.venueId,
      headlinerId: withHeadliner.actId,
      festivalId: null,
    });

    expect(choices.map((contact) => contact.id)).toStrictEqual([withHeadliner.id, atVenue.id]);
  });

  test("links a contact of the headliner by hand, none of another act", async ({
    db,
    insertGig,
  }) => {
    const act = await insertAct(db);
    const { id } = await insertGig();
    await updateBasics(db, id, support(act.id));
    const own = await insertActContact(db, { actId: act.id });
    const foreign = await insertActContact(db);

    const linked = [
      await linkContact(db, id, { contactId: own.id, roles: [] }),
      await linkContact(db, id, { contactId: foreign.id, roles: [] }),
    ];

    expect(linked).toStrictEqual([true, false]);
  });

  test("links no act contact to a gig without a headliner", async ({ db, insertGig }) => {
    const { id } = await insertGig({ venueId: null });
    const contact = await insertActContact(db);

    const linked = await linkContact(db, id, { contactId: contact.id, roles: [] });

    expect(linked).toBe(false);
  });
});
