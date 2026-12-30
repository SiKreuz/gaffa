import { assert, describe, expect } from "vitest";

import { freezeEstimates } from "#lib/gig/server/frozenEstimate.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { currentDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildCarInput } from "#lib/server/testing.js";
import { createCar } from "#lib/travel/server/car.service.js";

import { actions } from "./+page.server";

describe("the estimates of a tour's played gigs", () => {
  test("follow a change posted to the tour's travel", async ({
    db,
    visit,
    insertGig,
    insertMember,
  }) => {
    const gig = await insertGig({ status: "confirmed", date: "2018-05-12" });
    const tourId = await putOnTour(db, [gig]);
    await transaction(db, (tx) =>
      tx.orm.Gig.where({ id: gig.id }).updateFirst({ distanceKm: 120, returnKm: 120 }),
    );
    await freezeEstimates(db, currentDay());
    const before = await getGig(db, gig.id);
    const car = await createCar(db, buildCarInput({ fuel: "electric", ratePerKm: 0.2 }));
    const { id: as } = await insertMember("logistics");
    const form = { carIds: JSON.stringify([car]) };
    const { travel } = actions;
    assert(travel);

    await visit(
      { route: "/tours/[id]", params: { id: tourId }, as, search: "?/travel", form },
      travel,
    );
    const after = await getGig(db, gig.id);

    expect([before?.planned?.travel, after?.planned?.travel]).toStrictEqual([0, 48]);
  });
});
