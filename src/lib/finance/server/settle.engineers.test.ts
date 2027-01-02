import { describe, expect } from "vitest";

import { mixedGigs } from "#lib/gig/server/mixedGigs.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { actor, buildIncomeInput } from "#lib/server/financeTesting.js";
import { test } from "#lib/server/testing.js";
import { updateFinanceSettings } from "#lib/settings/server/settings.service.js";

import { addEntry } from "./ledger.service";
import { getSettlement, settle } from "./settle.service";

describe("settling a gig with two sound engineers", () => {
  test("pays one the fixed amount and the other a share", async ({
    db,
    root,
    insertGig,
    insertUser,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const member = await insertUser();
    const [fixed, automatic] = [await insertCrew(), await insertCrew()];
    await addGigEngineer(db, gig.id, fixed.id, 100);
    await addGigEngineer(db, gig.id, automatic.id);
    await updateFinanceSettings(db, {
      bandCutPercent: 0,
      engineerMinimum: 150,
      engineerBeforeCut: false,
    });
    await addEntry(db, root, { gigId: gig.id, actor: actor(member.id) }, buildIncomeInput(500));

    const outcome = await settle(
      db,
      { gigId: gig.id },
      {
        by: member.id,
        played: [{ gigId: gig.id, userIds: [member.id, fixed.id, automatic.id] }],
      },
    );
    const settlement = await getSettlement(db, { gigId: gig.id });

    expect(outcome).toBe("settled");
    expect(
      new Map(settlement?.shares.map((share) => [share.person.id, share.amount])),
    ).toStrictEqual(
      new Map([
        [member.id, 200],
        [fixed.id, 100],
        [automatic.id, 200],
      ]),
    );
  });

  test("is among the gigs of both", async ({ db, insertGig, insertCrew }) => {
    const gig = await insertGig();
    const [first, second, other] = [await insertCrew(), await insertCrew(), await insertCrew()];
    await addGigEngineer(db, gig.id, first.id);
    await addGigEngineer(db, gig.id, second.id);

    const mixed = await Promise.all(
      [first, second, other].map(({ id }) => mixedGigs(db, id).select("id").all()),
    );

    expect(mixed).toStrictEqual([[{ id: gig.id }], [{ id: gig.id }], []]);
  });
});
