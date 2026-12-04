import { describe, expect } from "vitest";

import type { GigId, TourId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { buildNewGigInput } from "#lib/server/newGigTesting.js";
import {
  buildGigBasicsInput,
  buildTourInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { createTour } from "#lib/tour/server/tour.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { getGig, updateBasics } from "./gig.service";
import { createGigs } from "./gigCreation.service";

async function onTour(db: Db, gig: { id: GigId; title: string; date: string }, tourId: TourId) {
  const basics = await getGig(db, gig.id);
  await updateBasics(
    db,
    gig.id,
    buildGigBasicsInput({
      title: gig.title,
      date: gig.date,
      venueId: basics?.basics.venueId,
      tourId,
    }),
  );
  const travel = buildTravelInput();
  await updateTravel(db, gig.id, travel);
  return travel;
}

describe("a new gig on a tour", () => {
  test("clears the stored leg of the stop that now comes after it", async ({
    db,
    insertGig,
    insertVenue,
    insertUser,
  }) => {
    const user = await insertUser();
    const tourId = await createTour(db, buildTourInput());
    const first = await insertGig({ date: "2027-03-01", venueId: (await insertVenue()).id });
    const last = await insertGig({ date: "2027-03-03", venueId: (await insertVenue()).id });
    const firstTravel = await onTour(db, first, tourId);
    await onTour(db, last, tourId);
    const venue = await insertVenue();
    const input = buildNewGigInput({
      stage: "confirmed",
      venueId: venue.id,
      tourId,
      dates: [{ date: "2027-03-02", venueId: venue.id }],
    });

    await createGigs(db, input, { userId: user.id, today: "2027-02-10" });
    const [before, after] = await Promise.all([getGig(db, first.id), getGig(db, last.id)]);

    expect(before?.travel.distanceKm).toBe(firstTravel.distanceKm);
    expect(after?.travel.distanceKm).toBeNull();
  });
});
