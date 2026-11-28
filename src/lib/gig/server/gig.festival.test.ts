import { describe, expect } from "vitest";

import { assignContact } from "#lib/contact/server/contact.service.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { getGig, updateBasics } from "./gig.service";

describe("a gig's festival", () => {
  test("stores the festival of a festival gig and takes its venue", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const festival = await insertFestival(db, { venueId: venue.id });
    const { id } = await insertGig();

    await updateBasics(
      db,
      id,
      buildGigBasicsInput({ type: "festival", festivalId: festival.id, venueId: null }),
    );
    const gig = await getGig(db, id);

    expect(gig?.basics.festivalId).toBe(festival.id);
    expect(gig?.basics.venueId).toBe(venue.id);
  });

  test("drops the festival when the gig is no festival gig", async ({ db, insertGig }) => {
    const festival = await insertFestival(db);
    const { id } = await insertGig();

    await updateBasics(db, id, buildGigBasicsInput({ type: "club", festivalId: festival.id }));
    const gig = await getGig(db, id);

    expect(gig?.basics.festivalId).toBeNull();
  });

  test("links the festival's contacts and unlinks them when it goes", async ({
    db,
    insertGig,
    insertContact,
  }) => {
    const festival = await insertFestival(db);
    const contact = await insertContact();
    await assignContact(db, {
      owner: { kind: "festival", id: festival.id },
      contactId: contact.id,
    });
    const { id } = await insertGig();
    const atFestival = buildGigBasicsInput({
      type: "festival",
      festivalId: festival.id,
      venueId: null,
    });

    await updateBasics(db, id, atFestival);
    const linked = await getGig(db, id);
    await updateBasics(db, id, { ...atFestival, festivalId: null });
    const unlinked = await getGig(db, id);

    expect(linked?.contacts.map((link) => link.contact.id)).toStrictEqual([contact.id]);
    expect(unlinked?.contacts).toStrictEqual([]);
  });

  test("moves to the new festival's site when the festival changes", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const [first, second] = [await insertVenue(), await insertVenue()];
    const before = await insertFestival(db, { venueId: first.id });
    const after = await insertFestival(db, { venueId: second.id });
    const { id } = await insertGig();
    const atFestival = buildGigBasicsInput({
      type: "festival",
      festivalId: before.id,
      venueId: null,
    });
    await updateBasics(db, id, atFestival);

    await updateBasics(db, id, { ...atFestival, festivalId: after.id, venueId: first.id });
    const gig = await getGig(db, id);

    expect(gig?.basics.venueId).toBe(second.id);
  });
});
