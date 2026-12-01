import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { houseEngineer } from "#lib/tech/tech.schema.js";
import { fakeId } from "#lib/testing/ids.js";

import { setEngineerShare } from "./engineerShare.service";
import { settle } from "./settle.service";

const mixes = (db: Db, gigId: GigId, engineerId: UserId) =>
  updateTech(db, gigId, buildTechInput({ soundEngineer: engineerId }));

describe("engineer share", () => {
  test("fixes the engineer's share of a gig and sets it back to automatic", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const gig = await insertGig();
    await mixes(db, gig.id, (await insertCrew()).id);

    const fixed = await setEngineerShare(db, gig.id, 120.5);
    const withShare = await getGig(db, gig.id);
    await setEngineerShare(db, gig.id, null);
    const automatic = await getGig(db, gig.id);

    expect(fixed).toBe("saved");
    expect(withShare?.engineerShare).toBe(120.5);
    expect(automatic?.engineerShare).toBeNull();
  });

  test("refuses a change once the gig is settled", async ({ db, insertGig, insertCrew }) => {
    const gig = await insertGig();
    const engineer = await insertCrew();
    await mixes(db, gig.id, engineer.id);
    await settle(
      db,
      { gigId: gig.id },
      { by: engineer.id, played: [{ gigId: gig.id, userIds: [engineer.id] }] },
    );

    const outcome = await setEngineerShare(db, gig.id, 50);

    expect(outcome).toBe("booksLocked");
    expect((await getGig(db, gig.id))?.engineerShare).toBeNull();
  });

  test("refuses a change once the gig's tour is settled", async ({ db, insertGig, insertCrew }) => {
    const gig = await insertGig();
    const engineer = await insertCrew();
    await mixes(db, gig.id, engineer.id);
    const tourId = await putOnTour(db, [gig]);
    await settle(db, { tourId }, { by: engineer.id, played: [{ gigId: gig.id, userIds: [] }] });

    const outcome = await setEngineerShare(db, gig.id, 50);

    expect(outcome).toBe("booksLocked");
  });

  test.for([
    { engineer: "", label: "no engineer" },
    { engineer: houseEngineer, label: "a house engineer" },
  ] as const)("refuses a share for a gig with $label", async ({ engineer }, { db, insertGig }) => {
    const gig = await insertGig();
    await updateTech(db, gig.id, buildTechInput({ soundEngineer: engineer }));

    const outcome = await setEngineerShare(db, gig.id, 50);

    expect(outcome).toBe("invalid");
  });

  test("reports an unknown gig", async ({ db }) => {
    const outcome = await setEngineerShare(db, fakeId("gig"), 50);

    expect(outcome).toBe("notFound");
  });

  test("clears the fixed share when the gig gets another engineer", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const gig = await insertGig();
    await mixes(db, gig.id, (await insertCrew()).id);
    await setEngineerShare(db, gig.id, 120);

    await mixes(db, gig.id, (await insertCrew()).id);
    const changed = await getGig(db, gig.id);

    expect(changed?.engineerShare).toBeNull();
  });

  test("keeps the fixed share when the tech section is saved with the same engineer", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const engineer = await insertCrew();
    await mixes(db, gig.id, engineer.id);
    await setEngineerShare(db, gig.id, 120);

    await mixes(db, gig.id, engineer.id);
    const saved = await getGig(db, gig.id);

    expect(saved?.engineerShare).toBe(120);
  });
});
