import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import { settle } from "#lib/finance/server/settle.service.js";
import type { UserId } from "#lib/ids.js";
import { insertAct } from "#lib/server/actTesting.js";
import type { Db } from "#lib/server/db.js";
import { buildNewGigInput, createdGigs } from "#lib/server/newGigTesting.js";
import { buildTourInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { createTour } from "#lib/tour/server/tour.service.js";

import { createGigs } from "./gigCreation.service";

const today = "2027-02-10";

async function insertSettledTour(db: Db, by: UserId) {
  const tourId = await createTour(db, buildTourInput());
  await settle(db, { tourId }, { by, played: [] });
  return tourId;
}

describe("new offers and fixed gigs", () => {
  test("creates one offer per date with the answer-by date and no request", async ({
    db,
    insertVenue,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const input = buildNewGigInput({
      stage: "pending",
      venueId: venue.id,
      answerBy: "2027-04-20",
      dates: [
        { date: "2027-05-01", venueId: venue.id },
        { date: "2027-05-02", venueId: venue.id },
      ],
    });

    const gigs = await createdGigs(db, input, { userId: user.id, today });

    expect(gigs.map((gig) => gig.basics.status)).toStrictEqual(["pending", "pending"]);
    expect(gigs.map((gig) => gig.basics.answerBy)).toStrictEqual(["2027-04-20", "2027-04-20"]);
    expect(gigs.map((gig) => gig.request)).toStrictEqual([null, null]);
  });

  test("creates a fixed gig in the past with the venue kind as its type", async ({
    db,
    insertVenue,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const input = buildNewGigInput({
      stage: "confirmed",
      type: "private",
      venueId: venue.id,
      dates: [{ date: "2021-06-01", venueId: venue.id }],
    });

    const [gig] = await createdGigs(db, input, { userId: user.id, today });

    expect(gig?.basics).toMatchObject({
      status: "confirmed",
      type: "private",
      date: "2021-06-01",
      title: venue.name,
    });
  });

  test("refuses an offer in the past", async ({ db, insertVenue, insertUser }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const input = buildNewGigInput({
      stage: "pending",
      venueId: venue.id,
      dates: [{ date: "2027-02-09", venueId: venue.id }],
    });

    const result = await createGigs(db, input, { userId: user.id, today });

    expect(result).toBe("pastDate");
  });

  test("creates no offer whose answer-by date has passed", async ({
    db,
    insertVenue,
    insertUser,
  }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const input = buildNewGigInput({
      stage: "pending",
      venueId: venue.id,
      answerBy: "2027-02-09",
      dates: [{ date: "2027-05-01", venueId: venue.id }],
    });

    const result = await createGigs(db, input, { userId: user.id, today });
    const gigs = await db.orm.Gig.select("id").all();

    expect(result).toBe("pastAnswerBy");
    expect(gigs).toStrictEqual([]);
  });

  test("puts a fixed gig on its tour", async ({ db, insertVenue, insertUser }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const tourId = await createTour(db, buildTourInput());
    const input = buildNewGigInput({
      stage: "confirmed",
      venueId: venue.id,
      tourId,
      dates: [{ date: "2027-05-01", venueId: venue.id }],
    });

    const [gig] = await createdGigs(db, input, { userId: user.id, today });

    expect(gig?.basics.tourId).toBe(tourId);
  });

  test.for([
    { refusal: "unknownTour", tour: () => fakeId("tour") },
    { refusal: "tourSettled", tour: insertSettledTour },
  ])(
    "creates nothing for a tour that is refused as $refusal",
    async ({ refusal, tour }, { db, insertVenue, insertUser }) => {
      const venue = await insertVenue();
      const user = await insertUser();
      const tourId = await tour(db, user.id);
      const input = buildNewGigInput({
        stage: "pending",
        venueId: venue.id,
        tourId,
        dates: [{ date: "2027-05-01", venueId: venue.id }],
      });

      const result = await createGigs(db, input, { userId: user.id, today });
      const gigs = await db.orm.Gig.select("id").all();

      expect(result).toBe(refusal);
      expect(gigs).toStrictEqual([]);
    },
  );

  test("keeps only the deal terms the deal type uses", async ({ db, insertVenue, insertUser }) => {
    const venue = await insertVenue();
    const user = await insertUser();
    const rent = faker.number.int({ min: 100, max: 900 });
    const input = buildNewGigInput({
      stage: "confirmed",
      venueId: venue.id,
      dealType: "venueRental",
      fee: faker.number.int({ min: 100, max: 900 }),
      doorPercent: 70,
      rent,
      dates: [{ date: "2027-05-01", venueId: venue.id }],
    });

    const [gig] = await createdGigs(db, input, { userId: user.id, today });

    expect(gig?.deal).toMatchObject({
      dealType: "venueRental",
      fee: null,
      doorPercent: null,
      rent,
    });
  });

  test("makes an offer to support a band without a venue", async ({ db, insertUser }) => {
    const user = await insertUser();
    const act = await insertAct(db);
    const input = buildNewGigInput({
      stage: "pending",
      to: "act",
      type: "support",
      actId: act.id,
      dates: [{ date: "2027-05-01", venueId: null }],
    });

    const [gig] = await createdGigs(db, input, { userId: user.id, today });

    expect(gig?.basics).toMatchObject({
      type: "support",
      headlinerId: act.id,
      venueId: null,
      title: `Support ${act.name}`,
    });
  });
});
