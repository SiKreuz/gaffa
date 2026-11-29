import { assert, describe, expect } from "vitest";

import { settle } from "#lib/finance/server/settle.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { transaction } from "#lib/server/db.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { buildTourInput, test } from "#lib/server/testing.js";
import { createTour } from "#lib/tour/server/tour.service.js";

import { createFestivalRequest } from "./festivalRequest.service";
import { venueYes } from "./venueYes.service";

const today = "2027-02-10";

describe("a festival saying yes to a request on a settled tour", () => {
  test("adds the further days outside the tour", async ({ db, insertUser }) => {
    const user = await insertUser();
    const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
    const ids = await createFestivalRequest(
      db,
      {
        to: "festival",
        title: "",
        venueId: null,
        actId: null,
        festivalId: festival.id,
        contactId: null,
        dates: [],
        dealType: "fixedFee",
        fee: 900,
        followUpWeeks: 2,
        note: "",
      },
      { userId: user.id, today },
    );
    assert(Array.isArray(ids) && ids[0] !== undefined);
    const [id] = ids;
    const tourId = await createTour(db, buildTourInput());
    await transaction(db, (tx) => tx.orm.Gig.where({ id }).update({ tourId }));
    await settle(db, { tourId }, { by: user.id, played: [] });

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      days: ["2027-06-11", "2027-06-12"],
      withdraw: [],
      userId: user.id,
      today,
    });
    const [, copyId] = outcome.accepted;
    assert(copyId !== undefined);
    const [source, copy] = [await getGig(db, id), await getGig(db, copyId)];

    expect(source?.basics.tourId).toBe(tourId);
    expect(copy?.basics.tourId).toBeNull();
  });
});
