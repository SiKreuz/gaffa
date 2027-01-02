import { assert, describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import type { GigId, UserId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import {
  buildAccommodationInput,
  buildCarInput,
  buildLodgingInput,
  buildTechInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { takeSeat } from "#lib/travel/server/seat.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { deleteUser } from "./leaving.service";

type Ids = { gigId: GigId; leaving: UserId; staying: UserId };

async function placeAll(db: Db, gigId: GigId, guestIds: UserId[]) {
  const carId = await createCar(db, buildCarInput({ seats: null }));
  await updateTravel(db, gigId, buildTravelInput({ carIds: [carId] }));
  for (const userId of guestIds) {
    await takeSeat(db, { gigId, carId, userId });
  }
  const spots = [buildLodgingInput({ guestIds, beds: null })];
  await updateAccommodation(db, gigId, buildAccommodationInput({ spots }));
  return carId;
}

describe("one of two sound engineers coming off a gig", () => {
  test.for([
    {
      how: "removed from Gaffa",
      takeOff: (db: Db, { leaving, staying }: Ids) => deleteUser(db, staying, leaving),
    },
    {
      how: "taken off in the tech section",
      takeOff: (db: Db, { gigId, staying }: Ids) =>
        updateTech(db, gigId, buildTechInput({ soundEngineers: [staying] })),
    },
  ])(
    "frees only their own seat, bed and share when $how",
    async ({ takeOff }, { db, insertGig, insertCrew }) => {
      const date = currentDay().add({ days: 7 }).toString();
      const { id: gigId } = await insertGig({ date });
      const [{ id: leaving }, { id: staying }] = [await insertCrew(), await insertCrew()];
      await addGigEngineer(db, gigId, leaving, 150);
      await addGigEngineer(db, gigId, staying, 90);
      const carId = await placeAll(db, gigId, [leaving, staying]);
      const before = await getGig(db, gigId);

      await takeOff(db, { gigId, leaving, staying });
      const gig = await getGig(db, gigId);

      assert(gig);
      expect(before?.travel.passengers).toHaveLength(2);
      expect(before?.accommodation.spots[0]?.guestIds).toHaveLength(2);
      expect(gig.travel.passengers).toStrictEqual([{ carId, userId: staying }]);
      expect(gig.accommodation.spots[0]?.guestIds).toStrictEqual([staying]);
      expect(gig.tech.soundEngineers).toMatchObject([{ id: staying }]);
      expect(gig.engineerShares).toStrictEqual([{ userId: staying, amount: 90 }]);
    },
  );
});
