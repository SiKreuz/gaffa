import { describe, expect } from "vitest";

import { actor, buildIncomeInput, putOnTour } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { addEntry } from "./ledger.service";
import { getSettlement, settle } from "./settle.service";

describe("keeping the money in the band", () => {
  test("settles the members at zero and still pays the engineer", async ({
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
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });
    await addEntry(db, root, { gigId: gig.id, actor: actor(member.id) }, buildIncomeInput(400));

    const outcome = await settle(
      db,
      { gigId: gig.id },
      {
        by: member.id,
        played: [{ gigId: gig.id, userIds: [member.id, engineer.id] }],
        keep: true,
      },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(outcome).toBe("settled");
    expect(settlement?.bandCut).toBe(220);
    expect(
      new Map(settlement?.shares.map((share) => [share.person.id, share.amount])),
    ).toStrictEqual(
      new Map([
        [member.id, 0],
        [engineer.id, 180],
      ]),
    );
  });

  test("keeps a tour's whole profit when no engineer played", async ({
    db,
    root,
    insertGig,
    insertUser,
  }) => {
    const confirmed = { status: "confirmed" } as const;
    const stops = [await insertGig(confirmed), await insertGig(confirmed)];
    const member = await insertUser();
    const tourId = await putOnTour(db, stops);
    await updateFinanceSettings(db, {
      bandCutPercent: 10,
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });
    await addEntry(db, root, { tourId, actor: actor(member.id) }, buildIncomeInput(512.34));
    const played = stops.map((stop) => ({ gigId: stop.id, userIds: [member.id] }));

    await settle(db, { tourId }, { by: member.id, played, keep: true });
    const settlement = await getSettlement(db, { tourId });

    expect(settlement?.bandCut).toBe(512.34);
    expect(settlement?.shares.map((share) => share.amount)).toStrictEqual([0]);
  });
});
