import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import { toDay } from "#lib/server/clock.js";
import { crewSettlementOf } from "#lib/server/crewPageTesting.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildDealInput, test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";

const before = toDay("2026-11-14");
const after = toDay("2026-11-15");
const ahead = { date: "2026-11-14", status: "confirmed" } as const;
const noCut = { bandCutPercent: 0, engineerMinimum: 0, engineerBeforeCut: false };
const fee = (amount: number) => buildDealInput({ dealType: "fixedFee", fee: amount });

describe("what a picked sound engineer can expect", () => {
  test("is the estimate of the gig until it is over", async ({
    db,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const { id } = await insertGig(ahead);
    const [member, crew] = [await insertUser(), await insertCrew()];
    await addGigEngineer(db, id, crew.id);
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });
    await updateDeal(db, id, fee(600));
    await updateFinanceSettings(db, noCut);

    const [early, late] = [
      await crewSettlementOf(db, id, crew.id, before),
      await crewSettlementOf(db, id, crew.id, after),
    ];

    expect(early).toMatchObject({ split: null, expected: { amount: 300, agreed: false } });
    expect(late).toMatchObject({ split: { kind: "preview" }, expected: null });
  });

  test("stays open while the income is unknown", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig(ahead);
    const crew = await insertCrew();
    await addGigEngineer(db, id, crew.id);

    const { expected } = await crewSettlementOf(db, id, crew.id, before);

    expect(expected).toStrictEqual({ amount: null, agreed: false });
  });

  test.for([0, 180])(
    "is the agreed amount of %i, whatever the deal",
    async (amount, { db, insertGig, insertCrew }) => {
      const { id } = await insertGig(ahead);
      const crew = await insertCrew();
      await addGigEngineer(db, id, crew.id, amount);

      const { expected } = await crewSettlementOf(db, id, crew.id, before);

      expect(expected).toStrictEqual({ amount, agreed: true });
    },
  );

  test("stays the one of the gig on a tour", async ({ db, insertGig, insertCrew }) => {
    const [mixed, other] = [
      await insertGig(ahead),
      await insertGig({ ...ahead, date: "2026-11-20" }),
    ];
    const crew = await insertCrew();
    await putOnTour(db, [mixed, other]);
    await addGigEngineer(db, mixed.id, crew.id);
    await updateDeal(db, mixed.id, fee(500));
    await updateDeal(db, other.id, fee(900));
    await updateFinanceSettings(db, noCut);

    const { expected } = await crewSettlementOf(db, mixed.id, crew.id, before);

    expect(expected).toStrictEqual({ amount: 500, agreed: false });
  });

  test("stays the estimate of a pending gig ahead, though the confirmed gigs of its tour are played", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const last = await insertGig(ahead);
    const mixed = await insertGig({ date: "2026-11-20", status: "pending" });
    const crew = await insertCrew();
    await putOnTour(db, [last, mixed]);
    await addGigEngineer(db, mixed.id, crew.id);
    await updateDeal(db, mixed.id, fee(500));
    await updateFinanceSettings(db, noCut);

    const settlement = await crewSettlementOf(db, mixed.id, crew.id, after);

    expect(settlement).toMatchObject({ split: null, expected: { amount: 500, agreed: false } });
  });

  test("is nothing on a pending gig whose day has passed", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const passed = await insertGig({ ...ahead, status: "pending" });
    const onTour = await insertGig({ ...ahead, status: "pending" });
    const later = await insertGig({ ...ahead, date: "2026-11-20" });
    const crew = await insertCrew();
    await putOnTour(db, [onTour, later]);

    for (const { id } of [passed, onTour]) {
      await addGigEngineer(db, id, crew.id, 180);
      const { expected } = await crewSettlementOf(db, id, crew.id, after);
      expect(expected).toBeNull();
    }
  });

  test("is nothing on a cancelled gig", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ ...ahead, status: "cancelled" });
    const crew = await insertCrew();
    await addGigEngineer(db, id, crew.id);

    const { expected } = await crewSettlementOf(db, id, crew.id, before);

    expect(expected).toBeNull();
  });
});
