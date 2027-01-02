import { describe, expect } from "vitest";

import { buildTechInput, test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { getSettlement, settle } from "./settle.service";

describe("settling a gig without entries", () => {
  test("gives members nothing and still pays the engineer the minimum", async ({
    db,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const member = await insertUser();
    const engineer = await insertCrew();
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [engineer.id] }));
    await updateFinanceSettings(db, {
      bandCutPercent: 10,
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });

    const outcome = await settle(
      db,
      { gigId: gig.id },
      { by: member.id, played: [{ gigId: gig.id, userIds: [member.id, engineer.id] }] },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });
    const amounts = new Map(settlement?.shares.map((share) => [share.person.id, share.amount]));

    expect(outcome).toBe("settled");
    expect(settlement?.bandCut).toBe(0);
    expect(amounts).toStrictEqual(
      new Map([
        [member.id, 0],
        [engineer.id, 150],
      ]),
    );
  });
});
