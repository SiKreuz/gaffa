import { assert, describe, expect } from "vitest";

import { settle } from "#lib/finance/server/settle.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { createGigs } from "#lib/gig/server/gigCreation.service.js";
import { toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import { insertFestival } from "#lib/server/festivalTesting.js";
import { buildNewGigInput } from "#lib/server/newGigTesting.js";
import { buildTourInput, test } from "#lib/server/testing.js";
import { createTour } from "#lib/tour/server/tour.service.js";

import { venueYes } from "./venueYes.service";

const today = "2027-02-10";
const day = toDay(today);

describe("a festival saying yes to a request on a settled tour", () => {
  test("adds the further days outside the tour", async ({ db, insertUser }) => {
    const user = await insertUser();
    const festival = await insertFestival(db, { startDate: "2027-06-11", endDate: "2027-06-13" });
    const ids = await createGigs(
      db,
      buildNewGigInput({
        to: "festival",
        type: "festival",
        festivalId: festival.id,
        contactId: null,
        fee: 900,
      }),
      { userId: user.id, today },
    );
    assert(Array.isArray(ids));
    const [id] = ids;
    assert(id !== undefined);
    const tourId = await createTour(db, buildTourInput());
    await transaction(db, (tx) => tx.orm.Gig.where({ id }).updateFirst({ tourId }));
    await settle(db, { tourId }, { by: user.id, played: [] });

    const outcome = await venueYes(db, {
      id,
      next: "offer",
      days: ["2027-06-11", "2027-06-12"],
      withdraw: [],
      userId: user.id,
      today: day,
    });
    const [, copyId] = outcome.accepted;
    assert(copyId !== undefined);
    const [source, copy] = [await getGig(db, id), await getGig(db, copyId)];

    expect(source?.basics.tourId).toBe(tourId);
    expect(copy?.basics.tourId).toBeNull();
  });
});
