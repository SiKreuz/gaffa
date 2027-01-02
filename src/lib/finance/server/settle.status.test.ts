import { assert, describe, expect } from "vitest";

import { getDaySheetGig, listCrewGigs } from "#lib/gig/server/crewGig.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { listGigs } from "#lib/gig/server/gigOverview.service.js";
import { crewGigOf } from "#lib/server/crewPageTesting.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { getTour } from "#lib/tour/server/tour.service.js";

import { settle } from "./settle.service";

describe("a settled split", () => {
  test("marks the gigs of a settled tour as settled", async ({ db, insertGig, insertUser }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const member = await insertUser();

    await settle(db, { tourId }, { by: member.id, played: [] });
    const settled = await getGig(db, gig.id);

    expect(settled?.settled).toBe(true);
  });

  test("shows a gig of a settled tour as settled in the list and on the tour", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const gig = await insertGig();
    const tourId = await putOnTour(db, [gig]);
    const member = await insertUser();

    await settle(db, { tourId }, { by: member.id, played: [] });
    const [listed] = await listGigs(db, await getSettings(db), member.id);
    const tour = await getTour(db, tourId);

    expect(listed?.settled).toBe(true);
    expect(tour?.stops.map((stop) => stop.settled)).toStrictEqual([true]);
  });

  test("reaches the sound engineer, but not the day sheet", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [crew.id] }));
    const played = [{ gigId: gig.id, userIds: [crew.id] }];
    await settle(db, { gigId: gig.id }, { by: crew.id, played });

    const crewGig = await crewGigOf(db, gig.id);
    const [summary] = await listCrewGigs(db, crew.id);
    const daySheet = await getDaySheetGig(db, gig.id);
    assert(daySheet);

    expect(crewGig.settled).toBe(true);
    expect(summary?.settled).toBe(true);
    expect(daySheet).not.toHaveProperty("settled");
  });

  test("reaches the sound engineer for a gig of a settled tour", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const gig = await insertGig();
    const crew = await insertCrew();
    const tourId = await putOnTour(db, [gig]);
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [crew.id] }));
    await settle(db, { tourId }, { by: crew.id, played: [] });

    const crewGig = await crewGigOf(db, gig.id);
    const [summary] = await listCrewGigs(db, crew.id);

    expect(crewGig.settled).toBe(true);
    expect(summary?.settled).toBe(true);
  });
});
