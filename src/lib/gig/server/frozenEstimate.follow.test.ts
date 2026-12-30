import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { settle } from "#lib/finance/server/settle.service.js";
import type { GigId } from "#lib/ids.js";
import { currentDay, toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { transaction } from "#lib/server/db.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import {
  buildDealInput,
  buildGigBasicsInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { clearRoutes, updateTravel } from "#lib/travel/server/travel.service.js";

import { freezeEstimates, keepingEstimateCurrent } from "./frozenEstimate.service";
import { updateBasics, updateTimetable } from "./gig.service";

const today = "2026-11-29";
const day = toDay(today);
const yesterday = "2026-11-28";

function plannedOf(db: Db, id: GigId) {
  return db.orm.Gig.where({ id }).select("plannedIncome", "plannedTravel", "plannedAt").first();
}

async function setFee(db: Db, id: GigId, fee: number) {
  await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee }));
}

describe("keepingEstimateCurrent", () => {
  test("stamps a frozen gig again when the change moves its plan", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await setFee(db, id, 400);
    await freezeEstimates(db, day);

    await keepingEstimateCurrent(db, id, () => setFee(db, id, 900));
    const planned = await plannedOf(db, id);

    expect(planned?.plannedIncome).toBe(900);
  });

  test("keeps the frozen estimate when the change leaves the plan as it was", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await setFee(db, id, 400);
    await freezeEstimates(db, day);
    await setFee(db, id, 900);

    await keepingEstimateCurrent(db, id, () => updateTimetable(db, id, []));
    const planned = await plannedOf(db, id);

    expect(planned?.plannedIncome).toBe(400);
  });

  test("leaves an estimate that isn't frozen yet open", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2026-12-02" });

    await keepingEstimateCurrent(db, id, () => setFee(db, id, 900));
    const planned = await plannedOf(db, id);

    expect(planned?.plannedAt).toBeNull();
  });

  test("keeps the estimate of a settled gig", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await setFee(db, id, 400);
    await freezeEstimates(db, day);
    await settle(db, { gigId: id }, { by: (await insertUser()).id, played: [] });

    await keepingEstimateCurrent(db, id, () => setFee(db, id, 900));
    const planned = await plannedOf(db, id);

    expect(planned?.plannedIncome).toBe(400);
  });

  test("returns what the change returns, also for an unknown gig", async ({ db }) => {
    const result = await keepingEstimateCurrent(db, fakeId("gig"), () =>
      Promise.resolve("changed"),
    );

    expect(result).toBe("changed");
  });

  test("stamps only the figures the change moved", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateTravel(db, id, buildTravelInput({ carIds: [], tolls: 20 }));
    await freezeEstimates(db, day);
    await updateTravel(db, id, buildTravelInput({ carIds: [], tolls: 35 }));

    await keepingEstimateCurrent(db, id, () => setFee(db, id, 900));
    const planned = await plannedOf(db, id);

    expect(planned).toMatchObject({ plannedIncome: 900, plannedTravel: 20 });
  });

  test("keeps the frozen travel when the change leaves the gig without a route", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateTravel(db, id, buildTravelInput({ carIds: [], tolls: 20 }));
    await freezeEstimates(db, day);

    await keepingEstimateCurrent(db, id, () =>
      transaction(db, (tx) => clearRoutes(tx, { legs: [id], returns: [] })),
    );
    const planned = await plannedOf(db, id);

    expect(planned?.plannedTravel).toBe(20);
  });

  test("keeps the estimate of a gig on a settled tour", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig({ status: "confirmed", date: yesterday });
    const tourId = await putOnTour(db, [{ id: gig.id, title: gig.title, date: yesterday }]);
    await setFee(db, gig.id, 400);
    await freezeEstimates(db, day);
    await settle(db, { tourId }, { by: (await insertUser()).id, played: [] });

    await keepingEstimateCurrent(db, gig.id, () => setFee(db, gig.id, 900));
    const planned = await plannedOf(db, gig.id);

    expect(planned?.plannedIncome).toBe(400);
  });

  test("leaves a gig thawed by the change unstamped", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: yesterday });
    await setFee(db, gig.id, 400);
    await freezeEstimates(db, day);
    const later = currentDay().add({ days: 3 }).toString();

    await keepingEstimateCurrent(db, gig.id, async () => {
      await updateBasics(db, gig.id, buildGigBasicsInput({ title: gig.title, date: later }));
      await setFee(db, gig.id, 900);
    });
    const planned = await plannedOf(db, gig.id);

    expect(planned?.plannedAt).toBeNull();
  });
});
