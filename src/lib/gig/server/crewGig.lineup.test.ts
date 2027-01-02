import { describe, expect } from "vitest";

import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import { crewGigOf } from "#lib/server/crewPageTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { getDaySheetGig } from "./crewGig.service";
import { updateLineup } from "./lineup.service";

describe("crew line-up", () => {
  test("hands out the support fees, but not on the day sheet", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineers: [crew.id] }));
    const act = await insertAct(db);
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: 250 })]);

    const gig = await crewGigOf(db, id);
    const daySheet = await getDaySheetGig(db, id);

    expect(gig.lineup).toMatchObject([{ name: act.name, fee: 250 }]);
    expect(gig.figures.support).toBe(250);
    expect(daySheet?.lineup).toMatchObject([{ name: act.name, fee: null }]);
  });
});
