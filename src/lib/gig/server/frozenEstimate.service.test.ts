import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { updateHospitality } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  buildDealInput,
  buildHospitalityInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { freezeEstimates, refreshEstimate } from "./frozenEstimate.service";
import { answerGig } from "./rsvp.service";

const today = "2026-11-29";
const yesterday = "2026-11-28";

function plannedOf(db: Db, id: GigId) {
  return db.orm.Gig.where({ id })
    .select("plannedIncome", "plannedTravel", "plannedPeople", "plannedAt")
    .first();
}

async function setFee(db: Db, id: GigId, fee: number) {
  await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee }));
}

describe("freezeEstimates", () => {
  test("stamps a played gig with its income, travel and people", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    const fee = faker.number.int({ min: 100, max: 2000 });
    const buyout = faker.number.int({ min: 5, max: 50 });
    const travel = buildTravelInput({ carIds: [] });
    await setFee(db, id, fee);
    await updateHospitality(db, id, buildHospitalityInput({ buyout }));
    await updateTravel(db, id, travel);
    const member = await insertUser();
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });

    await freezeEstimates(db, today);
    const planned = await plannedOf(db, id);

    expect(planned).toMatchObject({
      plannedIncome: fee + buyout,
      plannedTravel: travel.tolls,
      plannedPeople: 1,
    });
    expect(planned?.plannedAt).toBeInstanceOf(Date);
  });

  test("leaves a gig of today or later open", async ({ db, insertGig }) => {
    const tonight = await insertGig({ status: "confirmed", date: today });
    const later = await insertGig({ status: "confirmed", date: "2026-12-02" });

    await freezeEstimates(db, today);
    const planned = await Promise.all([plannedOf(db, tonight.id), plannedOf(db, later.id)]);

    expect(planned.map((gig) => gig?.plannedAt)).toStrictEqual([null, null]);
  });

  test.for(["requested", "pending", "declined", "cancelled"] as const)(
    "leaves a past %s gig open",
    async (status, { db, insertGig }) => {
      const { id } = await insertGig({ status, date: yesterday });

      await freezeEstimates(db, today);
      const planned = await plannedOf(db, id);

      expect(planned?.plannedAt).toBeNull();
    },
  );

  test("never overwrites a stamped gig", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await setFee(db, id, 400);
    await freezeEstimates(db, today);
    const first = await plannedOf(db, id);

    await setFee(db, id, 900);
    await freezeEstimates(db, "2026-11-30");
    const second = await plannedOf(db, id);

    expect(second).toStrictEqual(first);
  });
});

describe("refreshEstimate", () => {
  test("stamps a gig again with today's figures", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: yesterday });
    await setFee(db, id, 400);
    await freezeEstimates(db, today);
    await setFee(db, id, 900);

    const outcome = await refreshEstimate(db, id);
    const planned = await plannedOf(db, id);

    expect(outcome).toBe("refreshed");
    expect(planned?.plannedIncome).toBe(900);
  });

  test("refuses a gig whose estimate isn't frozen yet", async ({ db, insertGig }) => {
    const { id } = await insertGig({ status: "confirmed", date: "2026-12-02" });

    const outcome = await refreshEstimate(db, id);
    const planned = await plannedOf(db, id);

    expect(outcome).toBe("notFrozen");
    expect(planned?.plannedAt).toBeNull();
  });

  test("reports an unknown gig", async ({ db }) => {
    const outcome = await refreshEstimate(db, fakeId("gig"));

    expect(outcome).toBe("notFound");
  });
});
