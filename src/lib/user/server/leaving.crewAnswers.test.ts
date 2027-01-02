import { describe, expect } from "vitest";

import { answerAsCrew } from "#lib/gig/server/crewOffer.service.js";
import type { UserId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { inDays, sayAvailable, storedCrewAnswers } from "#lib/server/crewTesting.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { test, userClaims } from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";

import { changeUser, deleteUser } from "./leaving.service";
import { mergeIntoAccount } from "./merge.service";

type Leave = (db: Db, actorId: UserId, id: UserId, today: Temporal.PlainDate) => Promise<unknown>;

const leaving: { how: string; leave: Leave; keptWhilePicked: string[] }[] = [
  {
    how: "is removed",
    leave: (db, actorId, id, today) => deleteUser(db, actorId, id, today),
    keptWhilePicked: [],
  },
  {
    how: "becomes a band member",
    leave: (db, actorId, id, today) =>
      changeUser(db, actorId, { id, crew: false, roles: [] }, today),
    keptWhilePicked: ["no"],
  },
];

describe("the answers of a sound engineer", () => {
  test.for(leaving)(
    "stay only on played gigs when they $how",
    async ({ leave }, { db, insertGig, insertCrew, insertUser }) => {
      const [played, upcoming] = [
        await insertGig({ date: inDays(1) }),
        await insertGig({ date: inDays(5) }),
      ];
      const [crew, other, admin] = [await insertCrew(), await insertCrew(), await insertUser()];
      for (const gig of [played, upcoming]) {
        await sayAvailable(db, gig.id, crew.id);
        await sayAvailable(db, gig.id, other.id);
      }

      await leave(db, admin.id, crew.id, currentDay().add({ days: 3 }));

      expect(await storedCrewAnswers(db, played.id)).toHaveLength(2);
      expect(await storedCrewAnswers(db, upcoming.id)).toStrictEqual([
        { userId: other.id, answer: "yes" },
      ]);
    },
  );

  test.for(leaving)(
    "on an upcoming gig they are picked for are $keptWhilePicked when they $how",
    async ({ leave, keptWhilePicked }, { db, insertGig, insertCrew, insertUser }) => {
      const { id } = await insertGig({ date: inDays(5) });
      const [crew, admin] = [await insertCrew(), await insertUser()];
      await addGigEngineer(db, id, crew.id);
      await answerAsCrew(db, { gigId: id, userId: crew.id, answer: "no" });

      await leave(db, admin.id, crew.id, currentDay());

      const answers = await storedCrewAnswers(db, id);

      expect(answers.map(({ answer }) => answer)).toStrictEqual(keptWhilePicked);
    },
  );

  test("stay their own when an engineer without an account is merged into theirs", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig({ date: inDays(5) });
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    const account = await insertCrew();
    await sayAvailable(db, id, account.id);
    await addGigEngineer(db, id, engineerId);

    const merged = await mergeIntoAccount(db, { engineerId, accountId: account.id });

    expect(merged).toBe(true);
    expect(await storedCrewAnswers(db, id)).toStrictEqual([{ userId: account.id, answer: "yes" }]);
  });
});
