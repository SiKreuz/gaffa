import { describe, expect } from "vitest";

import { inDays } from "#lib/server/crewTesting.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test } from "#lib/server/testing.js";

import { answerAsCrew, countUnansweredOffers } from "./crewOffer.service";

describe("unanswered offers", () => {
  test("go down with each answer, whether available or not", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const replies = [
      { gigId: (await insertGig({ date: inDays(7) })).id, answer: "yes" },
      { gigId: (await insertGig({ date: inDays(8) })).id, answer: "no" },
    ] as const;
    const [crew, colleague] = [await insertCrew(), await insertCrew()];

    const counts = [await countUnansweredOffers(db, crew.id)];
    for (const reply of replies) {
      await answerAsCrew(db, { ...reply, userId: crew.id });
      counts.push(await countUnansweredOffers(db, crew.id));
    }

    expect(counts).toStrictEqual([2, 1, 0]);
    expect(await countUnansweredOffers(db, colleague.id)).toBe(2);
  });

  test("leave out requests, past gigs and gigs with an engineer", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    await insertGig({ status: "requested", date: inDays(7) });
    await insertGig({ date: inDays(-1) });
    const taken = await insertGig({ date: inDays(8) });
    const [crew, colleague] = [await insertCrew(), await insertCrew()];
    await addGigEngineer(db, taken.id, colleague.id);

    expect(await countUnansweredOffers(db, crew.id)).toBe(0);
  });
});
