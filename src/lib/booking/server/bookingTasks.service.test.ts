import { describe, expect } from "vitest";

import { answerAsCrew } from "#lib/gig/server/crewOffer.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { inDays } from "#lib/server/crewTesting.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test } from "#lib/server/testing.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import { listBookingTasks } from "./bookingTasks.service";

const sayNo = (db: Db, gigId: GigId, userId: UserId) =>
  answerAsCrew(db, { gigId, userId, answer: "no" });

const tasksOn = async (db: Db, today = currentDay()) =>
  listBookingTasks(db, await getSettings(db), today);

describe("a picked engineer who can't", () => {
  test("is a task for the gig, naming only them", async ({ db, insertGig, insertCrew }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(7) });
    const [out, other, notPicked] = [await insertCrew(), await insertCrew(), await insertCrew()];
    await sayNo(db, gig.id, notPicked.id);
    await addGigEngineer(db, gig.id, out.id);
    await addGigEngineer(db, gig.id, other.id);
    await sayNo(db, gig.id, out.id);

    const tasks = await tasksOn(db);

    expect(tasks).toMatchObject([
      { id: `engineerOut:${gig.id}`, kind: "engineerOut", names: [out.name], gig: { id: gig.id } },
    ]);
  });

  test("is no task once they take it back or the gig is over", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const [back, over] = [
      await insertGig({ status: "confirmed", date: inDays(9) }),
      await insertGig({ status: "confirmed", date: inDays(2) }),
    ];
    const crew = await insertCrew();
    for (const gig of [back, over]) {
      await addGigEngineer(db, gig.id, crew.id);
      await sayNo(db, gig.id, crew.id);
    }

    await answerAsCrew(db, { gigId: back.id, userId: crew.id, answer: "yes" });

    expect(await tasksOn(db, currentDay().add({ days: 5 }))).toStrictEqual([]);
    expect(await tasksOn(db)).toMatchObject([{ gig: { id: over.id } }]);
  });

  test("is no task when only someone not picked can't", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ status: "confirmed", date: inDays(7) });
    const [picked, other] = [await insertCrew(), await insertCrew()];
    await sayNo(db, id, other.id);
    await addGigEngineer(db, id, picked.id);

    expect(await tasksOn(db)).toStrictEqual([]);
  });

  test("is no task while nobody is picked", async ({ db, insertGig, insertCrew }) => {
    const { id } = await insertGig({ status: "confirmed", date: inDays(7) });
    const crew = await insertCrew();

    await sayNo(db, id, crew.id);

    expect(await tasksOn(db)).toStrictEqual([]);
  });
});
