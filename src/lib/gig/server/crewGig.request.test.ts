import { describe, expect } from "vitest";

import { closeRequest } from "#lib/booking/server/request.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { currentDay, now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { buildTechInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { listTourChoices } from "#lib/tour/server/tour.service.js";

import { isSoundEngineerOf, listCrewGigs, mixesOnTour } from "./crewGig.service";
import { listCrewCalendarGigs } from "./gigCalendar.service";
import { listGigChoices } from "./gigChoice.service";

const idsOf = (rows: { id: string }[]) => rows.map((row) => row.id);

type Declined = { requested: boolean; accepted: boolean };

async function decline(db: Db, id: GigId, { requested, accepted }: Declined): Promise<void> {
  await transaction(db, (tx) =>
    tx.orm.Gig.where({ id }).updateFirst({
      status: "declined",
      requestedAt: requested ? currentDay() : null,
      venueAcceptedAt: accepted ? now() : null,
    }),
  );
}

async function seenBy(db: Db, userId: UserId, gig: { id: GigId; title: string; date: string }) {
  const tourId = await putOnTour(db, [gig]);
  return {
    access: await isSoundEngineerOf(db, gig.id, userId),
    gigs: idsOf(await listCrewGigs(db, userId)),
    events: idsOf(await listCrewCalendarGigs(db, userId)),
    choices: idsOf(await listGigChoices(db, userId)),
    onTour: await mixesOnTour(db, tourId, userId),
    tours: (await listTourChoices(db, userId)).length,
  };
}

describe("closed requests and crew", () => {
  test("hides a request that was closed before the venue accepted", async ({
    db,
    insertGig,
    insertCrew,
    insertUser,
  }) => {
    const gig = await insertGig({ status: "requested" });
    const crew = await insertCrew();
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [crew.id] }));
    const { id: userId } = await insertUser();
    await closeRequest(db, { id: gig.id, outcome: "noAnswer", note: "", userId });

    const seen = await seenBy(db, crew.id, gig);

    expect(seen).toStrictEqual({
      access: false,
      gigs: [],
      events: [],
      choices: [],
      onTour: false,
      tours: 0,
    });
  });

  test.for([
    { name: "an offer", requested: false, accepted: false },
    { name: "a request the venue had accepted", requested: true, accepted: true },
  ])("keeps showing $name that was declined", async (closed, { db, insertGig, insertCrew }) => {
    const gig = await insertGig();
    const crew = await insertCrew();
    await updateTech(db, gig.id, buildTechInput({ soundEngineers: [crew.id] }));
    await decline(db, gig.id, closed);

    const seen = await seenBy(db, crew.id, gig);

    expect(seen).toStrictEqual({
      access: true,
      gigs: [gig.id],
      events: [gig.id],
      choices: [gig.id],
      onTour: true,
      tours: 1,
    });
  });

  test("leaves the band's own gig choices alone", async ({ db, insertGig }) => {
    const gig = await insertGig();
    await decline(db, gig.id, { requested: true, accepted: false });

    const choices = await listGigChoices(db);

    expect(choices.map((choice) => choice.id)).toStrictEqual([gig.id]);
  });
});
