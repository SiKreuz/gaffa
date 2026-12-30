import { assert, describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { updateHospitality } from "#lib/hospitality/server/hospitality.service.js";
import { toDay } from "#lib/server/clock.js";
import {
  buildDealInput,
  buildHospitalityInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { freezeEstimates, keepingEstimateCurrent } from "./frozenEstimate.service";
import { getGig } from "./gig.service";
import { countOverdueGigTasks, listGigs } from "./gigOverview.service";

const day = toDay("2026-11-29");
const yesterday = "2026-11-28";
const huge = 1e308;

describe("stored amounts too large to count", () => {
  test("leave the overview readable", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2026-12-05" });
    const { id: userId } = await insertUser();
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: huge }));
    await updateTravel(
      db,
      id,
      buildTravelInput({ distanceKm: huge, returnKm: huge, tolls: huge, carIds: [] }),
    );

    const gigs = await listGigs(db, await getSettings(db), userId);

    expect(gigs).toMatchObject([{ id, net: null, tripKm: null }]);
  });

  test.for([
    { deal: { dealType: "fixedFee", fee: huge }, buyout: null },
    { deal: { dealType: "fixedFee", fee: 500 }, buyout: huge },
    { deal: { dealType: "venueRental", rent: huge }, buyout: null },
    {
      deal: { dealType: "venueRental", rent: 0, ticketPresale: huge, expectedAttendance: 100 },
      buyout: null,
    },
  ] as const)(
    "freeze as unknown for $deal and buyout $buyout",
    async (stored, { db, insertGig }) => {
      const { id } = await insertGig({ status: "confirmed", date: yesterday });
      await updateDeal(db, id, buildDealInput(stored.deal));
      await updateHospitality(db, id, buildHospitalityInput({ buyout: stored.buyout }));

      await freezeEstimates(db, day);
      const gig = await getGig(db, id);

      expect(gig?.planned).toMatchObject({ income: null });
    },
  );

  test("can be corrected after an earlier version froze them as infinite", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: huge }));
    await updateHospitality(db, id, buildHospitalityInput({ buyout: null }));
    await freezeEstimates(db, day);
    await db.orm.Gig.where({ id }).updateFirst({ plannedIncome: Number.POSITIVE_INFINITY });

    await countOverdueGigTasks(db, day);
    await keepingEstimateCurrent(db, id, () =>
      updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 500 })),
    );
    const gig = await getGig(db, id);
    assert(gig);

    expect(gig.planned?.income).toBe(500);
  });
});
