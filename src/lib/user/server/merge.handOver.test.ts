import { describe, expect } from "vitest";

import { setEngineerShare } from "#lib/finance/server/engineerShare.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
import { addGigEngineer } from "#lib/server/engineerTesting.js";
import {
  buildAccommodationInput,
  buildCarInput,
  buildLodgingInput,
  buildTechInput,
  buildTravelInput,
  test,
  userClaims,
} from "#lib/server/testing.js";
import { createCrewWithoutAccount } from "#lib/server/userTesting.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { takeSeat } from "#lib/travel/server/seat.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

import { mergeIntoAccount } from "./merge.service";

describe("merging hands everything over", () => {
  test("hands the gig, car seat and sleeping spot over to the account", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineers: [engineerId] }));
    const van = await createCar(db, buildCarInput({ seats: null }));
    await updateTravel(db, id, buildTravelInput({ carIds: [van], ownTravel: false }));
    await takeSeat(db, { gigId: id, carId: van, userId: engineerId });
    const spots = [buildLodgingInput({ guestIds: [engineerId] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const account = await insertUser();

    const merged = await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const gig = await getGig(db, id);

    expect(merged).toBe(true);
    expect(gig?.tech.soundEngineers).toMatchObject([{ id: account.id }]);
    expect(gig?.travel.passengers).toStrictEqual([{ carId: van, userId: account.id }]);
    expect(gig?.accommodation.spots[0]?.guestIds).toStrictEqual([account.id]);
  });

  test("keeps the account's own seat on a gig where both sit", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineers: [engineerId] }));
    const van = await createCar(db, buildCarInput({ seats: null }));
    const golf = await createCar(db, buildCarInput({ seats: null }));
    await updateTravel(db, id, buildTravelInput({ carIds: [van, golf], ownTravel: false }));
    const account = await insertUser();
    await takeSeat(db, { gigId: id, carId: van, userId: engineerId });
    await takeSeat(db, { gigId: id, carId: golf, userId: account.id });

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const gig = await getGig(db, id);

    expect(gig?.travel.passengers).toStrictEqual([{ carId: golf, userId: account.id }]);
  });

  test("takes the engineer's seat over a seat in a car the gig no longer uses", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db);
    await updateTech(db, id, buildTechInput({ soundEngineers: [engineerId] }));
    const van = await createCar(db, buildCarInput({ seats: null }));
    const golf = await createCar(db, buildCarInput({ seats: null }));
    await updateTravel(db, id, buildTravelInput({ carIds: [van, golf], ownTravel: false }));
    const account = await insertUser();
    await takeSeat(db, { gigId: id, carId: van, userId: engineerId });
    await takeSeat(db, { gigId: id, carId: golf, userId: account.id });
    await updateTravel(db, id, buildTravelInput({ carIds: [van], ownTravel: false }));

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const gig = await getGig(db, id);

    expect(gig?.travel.passengers).toStrictEqual([{ carId: van, userId: account.id }]);
  });

  test("keeps the account's own sleeping spot on a gig where both sleep", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineers: [engineerId] }));
    const account = await insertUser();
    const spots = [
      buildLodgingInput({ guestIds: [engineerId] }),
      buildLodgingInput({ guestIds: [account.id] }),
    ];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const gig = await getGig(db, id);

    expect(gig?.accommodation.spots.map((spot) => spot.guestIds)).toStrictEqual([[], [account.id]]);
  });

  test("keeps the engineer's fixed share when merged into their account", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineers: [engineerId] }));
    await setEngineerShare(db, { gigId: id, userId: engineerId, amount: 200 });

    const account = await insertUser();
    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const gig = await getGig(db, id);

    expect(gig?.engineerShares).toStrictEqual([{ userId: account.id, amount: 200 }]);
  });

  test.for([
    { name: "the account's amount", own: 120, handedOver: 200, expected: 120 },
    { name: "an account's amount of zero", own: 0, handedOver: 200, expected: 0 },
    {
      name: "the other amount when the account has none",
      own: null,
      handedOver: 200,
      expected: 200,
    },
  ])(
    "keeps one engineer with $name when both mixed the gig",
    async ({ own, handedOver, expected }, { db, insertGig, insertCrew }) => {
      const { id } = await insertGig();
      const [account, other] = [await insertCrew(), await insertCrew()];
      const engineerId = await createCrewWithoutAccount(db);
      await addGigEngineer(db, id, account.id, own);
      await addGigEngineer(db, id, engineerId, handedOver);
      await addGigEngineer(db, id, other.id, 75);

      const merged = await mergeIntoAccount(db, { engineerId, accountId: account.id });
      const gig = await getGig(db, id);

      expect(merged).toBe(true);
      expect(new Set(gig?.tech.soundEngineers.map((engineer) => engineer.id))).toStrictEqual(
        new Set([account.id, other.id]),
      );
      expect(
        new Map(gig?.engineerShares.map(({ userId, amount }) => [userId, amount])),
      ).toStrictEqual(
        new Map([
          [account.id, expected],
          [other.id, 75],
        ]),
      );
    },
  );

  test("leaves the account's other gigs alone", async ({ db, insertGig, insertCrew }) => {
    const [mixedByAccount, mixedByOther] = [await insertGig(), await insertGig()];
    const account = await insertCrew();
    const engineerId = await createCrewWithoutAccount(db);
    await addGigEngineer(db, mixedByAccount.id, account.id, 60);
    await addGigEngineer(db, mixedByOther.id, engineerId);

    await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const gig = await getGig(db, mixedByAccount.id);

    expect(gig?.engineerShares).toStrictEqual([{ userId: account.id, amount: 60 }]);
  });
});
