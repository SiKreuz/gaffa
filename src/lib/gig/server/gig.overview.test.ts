import { assert, describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import {
  buildDealInput,
  buildGigBasicsInput,
  buildSongInput,
  buildTourInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { createSong, updateSetlist } from "#lib/song/server/song.service.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { updateBasics, updateTimetable } from "./gig.service";
import { listGigs } from "./gigOverview.service";

const settings = { bandSize: 4, petrolPrice: 1.8, dieselPrice: 1.7 };

describe("gig overview", () => {
  test("names the tour of a tour stop", async ({ db, insertGig }) => {
    const tourInput = buildTourInput();
    const tourId = await createTour(db, tourInput);
    const { id, ...basics } = await insertGig();
    await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId }));

    const [gig] = await listGigs(db, settings);

    expect(gig?.tour).toStrictEqual({ id: tourId, name: tourInput.name });
  });

  test("lists gigs by date as summaries with get-in and show time", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const venue = await insertVenue();
    const late = await insertGig({ date: "2027-05-01" });
    const early = await insertGig({ date: "2027-01-01", venueId: venue.id });
    await updateTimetable(db, early.id, [
      { kind: "departure", start: "13:00", end: "", label: "", fixed: false },
      { kind: "getin", start: "16:30", end: "", label: "", fixed: true },
      { kind: "show", start: "21:00", end: "", label: "", fixed: false },
    ]);

    const gigs = await listGigs(db, settings);

    expect(gigs.map((gig) => gig.id)).toStrictEqual([early.id, late.id]);
    expect(gigs[0]).toStrictEqual({
      id: early.id,
      title: early.title,
      date: early.date,
      status: early.status,
      type: "club",
      venue: { name: venue.name, city: venue.city },
      tour: null,
      departure: "13:00",
      getIn: "16:30",
      showTime: "21:00",
      hasSetlist: false,
      tripKm: null,
      net: null,
      tasks: null,
    });
  });

  test("adds the round trip and the net estimate to the overview", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 600 }));
    await updateTravel(db, id, buildTravelInput({ distanceKm: 100, tolls: 10, carIds: [] }));

    const [gig] = await listGigs(db, settings);

    expect(gig).toMatchObject({ tripKm: 200, net: 590 });
  });

  test("marks gigs with a setlist in the overview", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    expect((await listGigs(db, settings))[0]?.hasSetlist).toBe(false);
    const songId = await createSong(db, buildSongInput());

    await updateSetlist(db, id, { songs: [{ songId }] });
    const [gig] = await listGigs(db, settings);

    assert(gig);
    expect(gig.hasSetlist).toBe(true);
  });
});
