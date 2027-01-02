import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import { callAs } from "#lib/server/mcpTesting.js";
import {
  buildAccommodationInput,
  buildBacklineItemInput,
  buildCarInput,
  buildLodgingInput,
  buildTechInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { takeSeat } from "#lib/travel/server/seat.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { updateTech } from "./tech.service";

async function placeBoth(db: Db, gigId: GigId, ids: [UserId, UserId]) {
  await addGigEngineer(db, gigId, ids[0], 150);
  await addGigEngineer(db, gigId, ids[1], 90);
  const carId = await createCar(db, buildCarInput({ seats: null }));
  await updateTravel(db, gigId, buildTravelInput({ carIds: [carId] }));
  for (const userId of ids) {
    await takeSeat(db, { gigId, carId, userId });
  }
  const spots = [buildLodgingInput({ guestIds: ids, beds: null })];
  await updateAccommodation(db, gigId, buildAccommodationInput({ spots }));
}

async function engineersOf(db: Db, gigId: GigId) {
  const gig = await getGig(db, gigId);
  assert(gig);
  return {
    picked: new Set(gig.tech.soundEngineers.map((engineer) => engineer.id)),
    shares: new Map(gig.engineerShares.map(({ userId, amount }) => [userId, amount])),
    seated: new Set(gig.travel.passengers.map((passenger) => passenger.userId)),
    asleep: new Set(gig.accommodation.spots.flatMap((spot) => spot.guestIds)),
  };
}

describe("changing something else about the tech", () => {
  test.for([
    {
      how: "the rider through Claude",
      save: (db: Db, gigId: GigId) =>
        callAs(db, ["booking"], "set_gig_tech", { gigId, riderSent: true }),
    },
    {
      how: "the backline in the form",
      save: (db: Db, gigId: GigId, ids: UserId[]) =>
        updateTech(
          db,
          gigId,
          buildTechInput({ soundEngineers: ids, backline: [buildBacklineItemInput()] }),
        ),
    },
  ])(
    "keeps both engineers with their share, seat and bed: $how",
    async ({ save }, { db, insertGig, insertCrew }) => {
      const { id: gigId } = await insertGig();
      const [{ id: first }, { id: second }] = [await insertCrew(), await insertCrew()];
      await placeBoth(db, gigId, [first, second]);

      await save(db, gigId, [first, second]);
      const kept = await engineersOf(db, gigId);

      const both = new Set([first, second]);
      expect(kept).toStrictEqual({
        picked: both,
        shares: new Map([
          [first, 150],
          [second, 90],
        ]),
        seated: both,
        asleep: both,
      });
    },
  );
});
