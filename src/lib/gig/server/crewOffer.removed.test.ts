import { describe, expect } from "vitest";

import type { GigId } from "#lib/ids.js";
import { inDays, sayAvailable } from "#lib/server/crewTesting.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { buildGigBasicsInput, test } from "#lib/server/testing.js";
import { deleteUser } from "#lib/user/server/leaving.service.js";
import type { User } from "#lib/user/user.types.js";

import { answerAsCrew, crewView, listCrewOffers, listUnneededGigs } from "./crewOffer.service";
import { updateBasics } from "./gig.service";

type Setup = { db: Db; id: GigId; crew: Pick<User, "id">; gone: Pick<User, "id"> };

const waysIn = [
  {
    label: "left assigned by an older version",
    leave: async ({ db, id, crew, gone }: Setup) => {
      await sayAvailable(db, id, crew.id);
      await addGigEngineer(db, id, gone.id);
      await transaction(db, (tx) => tx.orm.User.where({ id: gone.id }).deleteFirst());
    },
  },
  {
    label: "who mixed the gig before it moved ahead",
    leave: async ({ db, id, crew, gone }: Setup) => {
      await addGigEngineer(db, id, gone.id);
      await updateBasics(db, id, buildGigBasicsInput({ date: inDays(-7) }));
      await deleteUser(db, crew.id, gone.id);
      await updateBasics(db, id, buildGigBasicsInput({ date: inDays(7) }));
      await sayAvailable(db, id, crew.id);
    },
  },
];

describe("a removed engineer", () => {
  test.for(waysIn)(
    "$label leaves the gig an open offer",
    async ({ leave }, { db, insertGig, insertCrew }) => {
      const { id } = await insertGig({ status: "confirmed", date: inDays(7) });
      const [crew, gone] = [await insertCrew(), await insertCrew()];
      await leave({ db, id, crew, gone });
      const own = { gigId: id, userId: crew.id };

      expect(await listCrewOffers(db, crew.id)).toMatchObject([{ id, answer: "yes" }]);
      expect(await listUnneededGigs(db, crew.id)).toStrictEqual([]);
      expect(await crewView(db, own)).toBe("offer");
      expect(await answerAsCrew(db, { ...own, answer: "no" })).toBe("answered");
    },
  );
});
