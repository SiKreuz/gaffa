import { describe, expect } from "vitest";

import type { GigId } from "#lib/ids.js";
import { toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildCarInput, buildTourTravelInput, test } from "#lib/server/testing.js";
import { updateTourTravel } from "#lib/tour/server/tour.service.js";
import { createCar } from "#lib/travel/server/car.service.js";

import { freezeEstimates, keepingTourEstimatesCurrent } from "./frozenEstimate.service";

const today = "2026-11-29";
const day = toDay(today);
const yesterday = "2026-11-28";

function plannedOf(db: Db, id: GigId) {
  return db.orm.Gig.where({ id }).select("plannedTravel").first();
}

describe("keepingTourEstimatesCurrent", () => {
  test("stamps the played gigs of a tour whose travel changes", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: yesterday });
    const tourId = await putOnTour(db, [{ id: gig.id, title: gig.title, date: yesterday }]);
    await transaction(db, (tx) =>
      tx.orm.Gig.where({ id: gig.id }).updateFirst({ distanceKm: 120, returnKm: 120 }),
    );
    await freezeEstimates(db, day);
    const before = await plannedOf(db, gig.id);
    const carId = await createCar(db, buildCarInput({ ratePerKm: 0.3 }));

    await keepingTourEstimatesCurrent(db, tourId, () =>
      updateTourTravel(db, tourId, buildTourTravelInput({ carIds: [carId] })),
    );
    const planned = await plannedOf(db, gig.id);

    expect(before?.plannedTravel).toBe(0);
    expect(planned?.plannedTravel).toBeGreaterThan(0);
  });
});
