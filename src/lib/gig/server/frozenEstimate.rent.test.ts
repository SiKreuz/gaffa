import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { toDay } from "#lib/server/clock.js";
import { buildDealInput, test } from "#lib/server/testing.js";

import { freezeEstimates, keepingEstimateCurrent } from "./frozenEstimate.service";
import { getGig } from "./gig.service";

const today = "2026-11-29";
const day = toDay(today);
const yesterday = "2026-11-28";

describe("freezing the rent", () => {
  test("stamps the rent of a rented venue", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateDeal(db, id, buildDealInput({ dealType: "venueRental", rent: 249.5 }));

    await freezeEstimates(db, day);
    const gig = await getGig(db, id);

    expect(gig?.planned?.rent).toBe(249.5);
  });

  test("follows a rent changed after the gig", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateDeal(db, id, buildDealInput({ dealType: "venueRental", rent: 249.5 }));
    await freezeEstimates(db, day);

    await keepingEstimateCurrent(db, id, () =>
      updateDeal(db, id, buildDealInput({ dealType: "venueRental", rent: 310 })),
    );
    const gig = await getGig(db, id);

    expect(gig?.planned?.rent).toBe(310);
  });

  test("drops the rent when the deal is no longer a rental", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateDeal(db, id, buildDealInput({ dealType: "venueRental", rent: 249.5 }));
    await freezeEstimates(db, day);

    await keepingEstimateCurrent(db, id, () =>
      updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 500 })),
    );
    const gig = await getGig(db, id);

    expect(gig?.planned).toMatchObject({ rent: null });
  });

  test("stamps no rent for any other deal", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 500 }));

    await freezeEstimates(db, day);
    const gig = await getGig(db, id);

    expect(gig?.planned).toMatchObject({ rent: null });
  });
});
