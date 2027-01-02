import { assert, describe, expect } from "vitest";

import { addEntry } from "#lib/finance/server/ledger.service.js";
import { freezeEstimates } from "#lib/gig/server/frozenEstimate.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId, TourId, VenueId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { actor, buildExpenseInput, putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildCarInput, buildTourTravelInput } from "#lib/server/testing.js";
import { updateTourTravel } from "#lib/tour/server/tour.service.js";
import { createCar } from "#lib/travel/server/car.service.js";

import { actions } from "./+page.server";

type Stop = { id: GigId; title: string; date: string };

const { delete: deleteAction } = actions;
const upcoming = [1, 2].map((days) => currentDay().add({ days }).toString());
const played = ["2018-05-12", "2018-05-13"];

async function routedTour(
  db: Db,
  stops: readonly Stop[],
  insertVenue: () => Promise<{ id: VenueId }>,
): Promise<TourId> {
  const tourId = await putOnTour(db, stops);
  for (const [index, { id }] of stops.entries()) {
    const fromHomeKm = index === 0 ? 500 : 550;
    const leg = { distanceKm: index === 0 ? 500 : 50, durationMin: 60 };
    const { id: venueId } = await insertVenue();
    await transaction(db, async (tx) => {
      await tx.orm.Venue.where({ id: venueId }).updateFirst({ fromHomeKm, fromHomeMin: 330 });
      await tx.orm.Gig.where({ id }).updateFirst({ venueId, ...leg, returnKm: 550 });
    });
  }
  return tourId;
}

describe("deleting a tour on its page", () => {
  test("gives its gigs their own route from home", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertVenue,
  }) => {
    assert(deleteAction);
    const [date, nextDate] = upcoming;
    const first = await insertGig({ status: "confirmed", date });
    const second = await insertGig({ status: "confirmed", date: nextDate });
    const id = await routedTour(db, [first, second], insertVenue);
    const { id: as } = await insertMember("booking");

    const visited = await visit(
      { route: "/tours/[id]", params: { id }, as, search: "?/delete", form: {} },
      deleteAction,
    );
    const gigs = await Promise.all([first, second].map((gig) => getGig(db, gig.id)));

    expect(visited.status).toBe(303);
    expect(gigs.map((gig) => gig?.travel.distanceKm)).toStrictEqual([500, 550]);
  });

  test("brings the frozen estimates of its played gigs along", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertVenue,
  }) => {
    assert(deleteAction);
    const [date, nextDate] = played;
    const first = await insertGig({ status: "confirmed", date });
    const second = await insertGig({ status: "confirmed", date: nextDate });
    const id = await routedTour(db, [first, second], insertVenue);
    const car = await createCar(
      db,
      buildCarInput({ fuel: "electric", electricityPrice: null, ratePerKm: 0.2 }),
    );
    await updateTourTravel(db, id, buildTourTravelInput({ carIds: [car] }));
    await freezeEstimates(db, currentDay());
    const before = await Promise.all([first, second].map((gig) => getGig(db, gig.id)));
    const { id: as } = await insertMember("booking");

    await visit(
      { route: "/tours/[id]", params: { id }, as, search: "?/delete", form: {} },
      deleteAction,
    );
    const after = await Promise.all([first, second].map((gig) => getGig(db, gig.id)));

    expect(before.map((gig) => gig?.planned?.travel)).toStrictEqual([100, 120]);
    expect(after.map((gig) => gig?.planned?.travel)).toStrictEqual([200, 220]);
  });

  test("leaves the routes alone when the tour has entries of its own", async ({
    db,
    root,
    visit,
    insertGig,
    insertMember,
    insertVenue,
  }) => {
    assert(deleteAction);
    const [date, nextDate] = upcoming;
    const first = await insertGig({ status: "confirmed", date });
    const second = await insertGig({ status: "confirmed", date: nextDate });
    const id = await routedTour(db, [first, second], insertVenue);
    const { id: as } = await insertMember("booking");
    await addEntry(db, root, { tourId: id, actor: actor(as) }, buildExpenseInput());

    const visited = await visit(
      { route: "/tours/[id]", params: { id }, as, search: "?/delete", form: {} },
      deleteAction,
    );
    const gig = await getGig(db, second.id);

    expect(visited.status).toBe(400);
    expect(gig?.travel.distanceKm).toBe(50);
  });
});
