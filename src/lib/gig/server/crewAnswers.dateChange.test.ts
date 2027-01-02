import { assert, describe, expect } from "vitest";

import type { GigId, UserId } from "#lib/ids.js";
import { inDays, storeCrewAnswers, storedCrewAnswers } from "#lib/server/crewTesting.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";

import { listCrewOffers } from "./crewOffer.service";
import { getGig, updateBasics } from "./gig.service";
import { answerGig } from "./rsvp.service";

const sayNo = (db: Db, gigId: GigId, userIds: readonly UserId[]) =>
  storeCrewAnswers(
    db,
    gigId,
    userIds.map((userId) => ({ userId, answer: "no" as const })),
  );

describe("crew answers when the gig moves", () => {
  test("are cleared for everyone while picked people and the band's answers stay", async ({
    db,
    insertGig,
    insertCrew,
    insertUser,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const [picked, other, member] = [await insertCrew(), await insertCrew(), await insertUser()];
    await addGigEngineer(db, id, picked.id);
    await sayNo(db, id, [picked.id, other.id]);
    await answerGig(db, { gigId: id, userId: member.id, answer: "yes" });

    await updateBasics(db, id, buildGigBasicsInput({ date: inDays(8) }));
    const gig = await getGig(db, id);

    expect(await storedCrewAnswers(db, id)).toStrictEqual([]);
    expect(gig?.tech.soundEngineers).toMatchObject([{ id: picked.id }]);
    expect(gig?.rsvps).toMatchObject([{ userId: member.id, answer: "yes" }]);
  });

  test("count as unanswered again when Claude moves the gig", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    await sayNo(db, id, [crew.id]);

    const saved = await callAs(db, ["booking"], "update_gig", { id, date: inDays(9) });

    assert(saved.ok);

    expect(await listCrewOffers(db, crew.id)).toMatchObject([{ id, answer: null }]);
  });

  test("stay on a save that leaves the date alone", async ({ db, insertGig, insertCrew }) => {
    const gig = await insertGig({ date: inDays(7) });
    const crew = await insertCrew();
    await sayNo(db, gig.id, [crew.id]);

    await updateBasics(db, gig.id, buildGigBasicsInput({ date: gig.date }));

    expect(await storedCrewAnswers(db, gig.id)).toHaveLength(1);
  });
});
