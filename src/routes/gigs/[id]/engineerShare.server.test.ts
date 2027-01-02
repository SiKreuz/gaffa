import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test } from "#lib/server/routeTesting.js";

import { sectionActions } from "./sections.server";

const search = "?/engineerShare";

describe("fixing a sound engineer's share", () => {
  test("saves the amount for the posted engineer", async ({
    db,
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [finance, engineer] = [await insertMember("finance"), await insertCrew()];
    await addGigEngineer(db, id, engineer.id);
    await addGigEngineer(db, id, (await insertCrew()).id);
    const form = { engineerId: engineer.id, engineerShare: "80,5" };

    const { status } = await visit(
      { route: "/gigs/[id]", params: { id }, as: finance.id, search, form },
      sectionActions.engineerShare,
    );
    const gig = await getGig(db, id);

    expect(status).toBe(200);
    expect(gig?.engineerShares).toStrictEqual([{ userId: engineer.id, amount: 80.5 }]);
  });

  test("refuses a post without an engineer or for someone else", async ({
    visit,
    insertGig,
    insertMember,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [finance, crew] = [await insertMember("finance"), await insertCrew()];
    const post = (form: Record<string, string>) =>
      visit(
        { route: "/gigs/[id]", params: { id }, as: finance.id, search, form },
        sectionActions.engineerShare,
      );

    const unnamed = await post({ engineerShare: "80" });
    const notMixing = await post({ engineerId: crew.id, engineerShare: "80" });

    expect([unnamed.status, notMixing.status]).toStrictEqual([400, 400]);
  });
});
