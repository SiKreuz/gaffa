import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { buildDealInput, test } from "#lib/server/testing.js";

import { freezeEstimates } from "./frozenEstimate.service";
import { getGig } from "./gig.service";

const today = "2026-11-29";
const yesterday = "2026-11-28";

describe("freezing the rent", () => {
  test("stamps the rent of a rented venue", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateDeal(db, id, buildDealInput({ dealType: "venueRental", rent: 249.5 }));

    await freezeEstimates(db, today);
    const gig = await getGig(db, id);

    expect(gig?.planned?.rent).toBe(249.5);
  });

  test("stamps no rent for any other deal", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 500 }));

    await freezeEstimates(db, today);
    const gig = await getGig(db, id);

    expect(gig?.planned).toMatchObject({ rent: null });
  });
});
