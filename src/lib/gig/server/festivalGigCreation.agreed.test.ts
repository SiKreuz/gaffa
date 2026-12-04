import { assert, describe, expect } from "vitest";

import { festivalLabel } from "#lib/festival/festival.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { buildNewGigInput } from "#lib/server/newGigTesting.js";
import { test } from "#lib/server/testing.js";

import { getGig } from "./gig.service";
import { createGigs } from "./gigCreation.service";

const today = "2027-02-10";

describe("new offers and fixed gigs at a festival", () => {
  test("creates one festival gig per offered day at the festival site", async ({
    db,
    insertVenue,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const festival = await insertFestival(db, {
      startDate: "2027-06-11",
      endDate: "2027-06-13",
      venueId: venue.id,
    });
    const input = buildNewGigInput({
      stage: "pending",
      to: "festival",
      type: "festival",
      festivalId: festival.id,
      dates: [
        { date: "2027-06-11", venueId: null },
        { date: "2027-06-13", venueId: null },
      ],
    });

    const ids = await createGigs(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const gigs = await Promise.all(ids.map((id) => getGig(db, id)));

    expect(gigs.map((gig) => gig?.basics.date)).toStrictEqual(["2027-06-11", "2027-06-13"]);
    expect(gigs.map((gig) => gig?.basics.openUntil)).toStrictEqual([null, null]);
    expect(gigs[0]?.basics).toMatchObject({
      status: "pending",
      type: "festival",
      festivalId: festival.id,
      venueId: venue.id,
      title: festivalLabel(festival),
    });
  });

  test("creates nothing for a day outside the festival", async ({ db, insertUser }) => {
    const user = await insertUser();
    const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
    const input = buildNewGigInput({
      stage: "confirmed",
      to: "festival",
      type: "festival",
      festivalId: festival.id,
      dates: [{ date: "2027-06-14", venueId: null }],
    });

    const result = await createGigs(db, input, { userId: user.id, today });
    const gigs = await db.orm.Gig.select("id").all();

    expect(result).toBe("dayOutsideFestival");
    expect(gigs).toStrictEqual([]);
  });

  test("refuses an offer for a festival day that has passed", async ({ db, insertUser }) => {
    const user = await insertUser();
    const festival = await insertFestival(db, { startDate: "2027-02-08", endDate: "2027-02-12" });
    const input = buildNewGigInput({
      stage: "pending",
      to: "festival",
      type: "festival",
      festivalId: festival.id,
      dates: [{ date: "2027-02-09", venueId: null }],
    });

    const result = await createGigs(db, input, { userId: user.id, today });

    expect(result).toBe("pastDate");
  });

  test("records a festival gig that was already played", async ({ db, insertUser }) => {
    const user = await insertUser();
    const festival = await insertFestival(db, { startDate: "2025-06-11", endDate: "2025-06-13" });
    const input = buildNewGigInput({
      stage: "confirmed",
      to: "festival",
      type: "festival",
      festivalId: festival.id,
      dates: [{ date: "2025-06-12", venueId: null }],
    });

    const ids = await createGigs(db, input, { userId: user.id, today });
    assert(Array.isArray(ids));
    const [id] = ids;
    assert(id !== undefined);
    const gig = await getGig(db, id);

    expect(gig?.basics).toMatchObject({ status: "confirmed", date: "2025-06-12" });
  });
});
