import { describe, expect } from "vitest";

import { buildSupportActInput, insertAct } from "#lib/server/actTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";

import { getCrewGig } from "./crewGig.service";
import { updateLineup } from "./lineup.service";

describe("crew line-up", () => {
  test("hands out the line-up without the support fees", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, id, buildTechInput({ soundEngineer: crew.id }));
    const act = await insertAct(db);
    await updateLineup(db, id, [buildSupportActInput({ actId: act.id, fee: 250 })]);

    const gig = await getCrewGig(db, id);

    expect(gig?.lineup.map(({ name, fee }) => ({ name, fee }))).toStrictEqual([
      { name: act.name, fee: null },
    ]);
  });
});
