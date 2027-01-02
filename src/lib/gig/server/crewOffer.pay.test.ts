import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { inDays, sayAvailable } from "#lib/server/crewTesting.js";
import { buildDealInput, test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";

import { getCrewOffer } from "./crewOffer.service";
import { answerGig } from "./rsvp.service";

describe("the expected pay of an open offer", () => {
  test("follows the band's rules and answers, not other engineers' answers", async ({
    db,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const [absent, crew, colleague] = [await insertUser(), await insertCrew(), await insertCrew()];
    await insertUser();
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 1000 }));
    await answerGig(db, { gigId: id, userId: absent.id, answer: "no", answeredById: absent.id });
    await sayAvailable(db, id, colleague.id);
    await updateFinanceSettings(db, {
      bandCutPercent: 10,
      engineerMinimum: 0,
      engineerBeforeCut: false,
    });

    const offer = await getCrewOffer(db, { gigId: id, userId: crew.id });

    expect(offer?.expectedPay).toBe(450);
  });

  test("is open while the deal is empty", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();

    const offer = await getCrewOffer(db, { gigId: id, userId: crew.id });

    expect(offer).toMatchObject({ id, expectedPay: null });
  });
});
