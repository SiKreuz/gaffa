import { describe, expect } from "vitest";

import { assignContact, getContact } from "#lib/contact/server/contact.service.js";
import { transaction } from "#lib/server/db.js";
import { buildFestivalInput, insertFestival } from "#lib/server/festivalTesting.js";
import { test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { deleteVenue } from "#lib/venue/server/venue.service.js";

import {
  createFestival,
  deleteFestival,
  getFestival,
  listFestivals,
  updateFestival,
} from "./festival.service";

describe("festivals", () => {
  test("returns a festival with its venue", async ({ db, insertVenue }) => {
    const venue = await insertVenue();
    const { id, ...input } = await insertFestival(db, { venueId: venue.id });

    const festival = await getFestival(db, id);

    expect(festival).toStrictEqual({
      id,
      ...input,
      venue: { id: venue.id, name: venue.name, city: venue.city },
      contacts: [],
      gigs: [],
    });
  });

  test("stores no unknown venue", async ({ db }) => {
    const { id } = await insertFestival(db, { venueId: fakeId("venue") });

    const festival = await getFestival(db, id);

    expect(festival?.venueId).toBeNull();
  });

  test("refuses a name the same year has, but not another year", async ({ db }) => {
    await insertFestival(db, { name: "Waldrock", startDate: "2027-06-11", endDate: "2027-06-13" });

    const created = [
      await createFestival(
        db,
        buildFestivalInput({ name: " waldrock", startDate: "2027-08-01", endDate: "2027-08-01" }),
      ),
      await createFestival(
        db,
        buildFestivalInput({ name: "Waldrock", startDate: "2028-06-09", endDate: "2028-06-11" }),
      ),
    ];

    expect(created[0]).toBeUndefined();
    expect(created[1]).toBeTypeOf("string");
  });

  test("updates a festival and reports an unknown one", async ({ db }) => {
    const { id } = await insertFestival(db);
    const input = buildFestivalInput();

    const found = [
      await updateFestival(db, id, input),
      await updateFestival(db, fakeId("festival"), buildFestivalInput()),
    ];
    const festival = await getFestival(db, id);

    expect(found).toStrictEqual([true, false]);
    expect(festival?.name).toBe(input.name);
  });

  test("keeps its own name on update", async ({ db }) => {
    const { id, ...input } = await insertFestival(db);

    const found = await updateFestival(db, id, { ...input, notes: "neu" });

    expect(found).toBe(true);
  });

  test("lists festivals by first day with the venue's city", async ({ db, insertVenue }) => {
    const venue = await insertVenue();
    const later = await insertFestival(db, { startDate: "2027-08-01", endDate: "2027-08-02" });
    const earlier = await insertFestival(db, {
      startDate: "2027-06-11",
      endDate: "2027-06-13",
      venueId: venue.id,
    });

    const festivals = await listFestivals(db);

    expect(festivals.map(({ id, city }) => ({ id, city }))).toStrictEqual([
      { id: earlier.id, city: venue.city },
      { id: later.id, city: "" },
    ]);
  });

  test("keeps the festival when its venue is deleted", async ({ db, insertVenue, root }) => {
    const venue = await insertVenue();
    const { id } = await insertFestival(db, { venueId: venue.id });

    await deleteVenue(db, root, venue.id);
    const festival = await getFestival(db, id);

    expect(festival?.venue).toBeNull();
  });

  test("lists its contacts and keeps them when the festival is deleted", async ({
    db,
    insertContact,
  }) => {
    const { id } = await insertFestival(db);
    const contact = await insertContact();
    await assignContact(db, { owner: { kind: "festival", id }, contactId: contact.id });

    const festival = await getFestival(db, id);
    await deleteFestival(db, id);
    const kept = await getContact(db, contact.id);

    expect(festival?.contacts.map((entry) => entry.id)).toStrictEqual([contact.id]);
    expect(kept?.owners).toStrictEqual([{ kind: "venue", id: contact.venueId }]);
  });

  test("lists its gigs by date", async ({ db, insertGig }) => {
    const { id } = await insertFestival(db);
    const later = await insertGig({ date: "2028-07-12" });
    const earlier = await insertGig({ date: "2028-07-10" });
    await transaction(db, async (tx) => {
      await tx.orm.Gig.where((gig) => gig.id.in([later.id, earlier.id])).updateAll({
        festivalId: id,
      });
    });

    const festival = await getFestival(db, id);

    expect(festival?.gigs.map((gig) => [gig.id, gig.date])).toStrictEqual([
      [earlier.id, "2028-07-10"],
      [later.id, "2028-07-12"],
    ]);
  });

  test("returns undefined for an unknown festival", async ({ db }) => {
    const festival = await getFestival(db, fakeId("festival"));

    expect(festival).toBeUndefined();
  });
});
