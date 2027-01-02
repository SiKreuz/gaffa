import { describe, expect } from "vitest";

import { actor, buildIncomeInput } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { addEntry } from "./ledger.service";
import { getSettlement, settle } from "./settle.service";

describe("settling with the engineer paid before or after the band cut", () => {
  test.for([
    { engineerFirst: true, engineerBeforeCut: false, bandCut: 20, memberShare: 180, own: 200 },
    { engineerFirst: false, engineerBeforeCut: true, bandCut: 40, memberShare: 180, own: 180 },
  ])(
    "follows the posted order engineerFirst=$engineerFirst over the default",
    async (
      { engineerFirst, engineerBeforeCut, bandCut, memberShare, own },
      { db, root, insertGig, insertUser, insertCrew },
    ) => {
      const gig = await insertGig();
      const member = await insertUser();
      const engineer = await insertCrew();
      await updateTech(db, gig.id, buildTechInput({ soundEngineers: [engineer.id] }));
      await updateFinanceSettings(db, {
        bandCutPercent: 10,
        engineerMinimum: 0,
        engineerBeforeCut,
      });
      await addEntry(db, root, { gigId: gig.id, actor: actor(member.id) }, buildIncomeInput(400));

      await settle(
        db,
        { gigId: gig.id },
        {
          by: member.id,
          played: [{ gigId: gig.id, userIds: [member.id, engineer.id] }],
          engineerFirst,
        },
      );
      const settlement = await getSettlement(db, { gigId: gig.id });

      expect(settlement?.bandCut).toBe(bandCut);
      expect(
        new Map(settlement?.shares.map((share) => [share.person.id, share.amount])),
      ).toStrictEqual(
        new Map([
          [member.id, memberShare],
          [engineer.id, own],
        ]),
      );
    },
  );

  test("falls back to the settings' order when none is posted", async ({
    db,
    root,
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
      engineerMinimum: 0,
      engineerBeforeCut: true,
    });
    await addEntry(db, root, { gigId: gig.id, actor: actor(member.id) }, buildIncomeInput(400));

    await settle(
      db,
      { gigId: gig.id },
      { by: member.id, played: [{ gigId: gig.id, userIds: [member.id, engineer.id] }] },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(settlement?.bandCut).toBe(20);
  });
});
