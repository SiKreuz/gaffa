import { assert, describe, expect } from "vitest";

import { dayText, toDay } from "#lib/server/clock.js";
import {
  buildCarInput,
  buildGigBasicsInput,
  buildTourInput,
  buildTourTravelInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { createTour, getTour, updateTourTravel } from "#lib/tour/server/tour.service.js";
import { tourLegs } from "#lib/tour/tour.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { freezeEstimates } from "./frozenEstimate.service";
import { updateBasics } from "./gig.service";

describe("freezing a tour's estimates", () => {
  test("costs each stop as the leg the tour shows", async ({ db, insertGig }) => {
    const tourId = await createTour(db, buildTourInput());
    const carId = await createCar(db, buildCarInput());
    await updateTourTravel(db, tourId, buildTourTravelInput({ carIds: [carId] }));
    const stops = [
      await insertGig({ status: "confirmed", date: "2026-11-26" }),
      await insertGig({ status: "confirmed", date: "2026-11-28" }),
    ];
    await Promise.all(
      stops.map(async (gig) => {
        await updateBasics(db, gig.id, buildGigBasicsInput({ ...gig, tourId }));
        await updateTravel(db, gig.id, buildTravelInput({ carIds: [] }));
      }),
    );

    await freezeEstimates(db, toDay("2026-11-29"));
    const rows = await db.orm.Gig.where({ tourId }).select("date", "plannedTravel").all();
    const planned = rows.map((row) => ({ ...row, date: dayText(row.date) }));

    const tour = await getTour(db, tourId);
    assert(tour);
    const legs = tourLegs(tour.stops, await getSettings(db));

    expect(legs.map((leg) => leg.returnsHome)).toStrictEqual([false, true]);
    expect(planned.toSorted((a, b) => a.date.localeCompare(b.date))).toStrictEqual(
      legs.map((leg) => ({ date: leg.stop.date, plannedTravel: leg.cost })),
    );
  });
});
