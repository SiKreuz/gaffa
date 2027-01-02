import { describe, expect } from "vitest";

import { updateDeal } from "#lib/deal/server/deal.service.js";
import { answerGig } from "#lib/gig/server/rsvp.service.js";
import type { UserId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test } from "#lib/server/routeTesting.js";
import { buildDealInput } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";

import { load } from "./+page.server";

describe("the expected share on the crew page", () => {
  test("tells two picked engineers what each can expect, and nothing of the other", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig({
      status: "confirmed",
      date: currentDay().add({ days: 3 }).toString(),
    });
    const [member, automatic, fixed] = [
      await insertMember("finance"),
      await insertCrew(),
      await insertCrew(),
    ];
    await addGigEngineer(db, id, automatic.id);
    await addGigEngineer(db, id, fixed.id, 234.56);
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });
    await updateFinanceSettings(db, {
      bandCutPercent: 0,
      engineerMinimum: 0,
      engineerBeforeCut: false,
    });
    await updateDeal(db, id, buildDealInput({ dealType: "fixedFee", fee: 1034.56 }));
    const view = async (as: UserId) => {
      const { result } = await visit({ route: "/gigs/[id]", params: { id }, as }, load);
      return result;
    };

    const [toAutomatic, toFixed] = [await view(automatic.id), await view(fixed.id)];

    expect(toAutomatic).toMatchObject({
      settlement: { split: null, expected: { amount: 400, agreed: false } },
    });
    expect(toFixed).toMatchObject({
      settlement: { split: null, expected: { amount: 234.56, agreed: true } },
    });
    expect(JSON.stringify(toAutomatic)).not.toContain("234.56");
    expect(JSON.stringify(toFixed)).not.toMatch(/:400[,}]/u);
    for (const sent of [toAutomatic, toFixed]) {
      expect(sent).not.toHaveProperty("gig.figures.people");
      expect(JSON.stringify(sent)).not.toMatch(/"(?:engineerShares|share|perPerson)"/u);
    }
  });
});
