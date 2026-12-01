import { describe, expect } from "vitest";

import { setEngineerShare } from "#lib/finance/server/engineerShare.service.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { updateAccommodation } from "#lib/hospitality/server/hospitality.service.js";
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

import { mergeIntoAccount, removeCrewWithoutAccount } from "./merge.service";

describe("merging hands everything over", () => {
  test("hands the gig, car seat and sleeping spot over to the account", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineer: engineerId }));
    const van = await createCar(db, buildCarInput({ seats: null }));
    await updateTravel(db, id, buildTravelInput({ carIds: [van], ownTravel: false }));
    await takeSeat(db, { gigId: id, carId: van, userId: engineerId });
    const spots = [buildLodgingInput({ guestIds: [engineerId] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));
    const account = await insertUser();

    const merged = await mergeIntoAccount(db, { engineerId, accountId: account.id });
    const gig = await getGig(db, id);

    expect(merged).toBe(true);
    expect(gig?.tech.soundEngineer?.id).toBe(account.id);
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
    await updateTech(db, id, buildTechInput({ soundEngineer: engineerId }));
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
    await updateTech(db, id, buildTechInput({ soundEngineer: engineerId }));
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
    await updateTech(db, id, buildTechInput({ soundEngineer: engineerId }));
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

  test("frees the gig, car seat and sleeping spot when the entry is removed", async ({
    db,
    insertGig,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineer: engineerId }));
    const van = await createCar(db, buildCarInput({ seats: null }));
    await updateTravel(db, id, buildTravelInput({ carIds: [van], ownTravel: false }));
    await takeSeat(db, { gigId: id, carId: van, userId: engineerId });
    const spots = [buildLodgingInput({ guestIds: [engineerId] })];
    await updateAccommodation(db, id, buildAccommodationInput({ spots }));

    await removeCrewWithoutAccount(db, engineerId);
    const gig = await getGig(db, id);

    expect(gig?.tech.soundEngineer).toBeNull();
    expect(gig?.travel.passengers).toStrictEqual([]);
    expect(gig?.accommodation.spots[0]?.guestIds).toStrictEqual([]);
  });

  test("clears the engineer's fixed share when the entry is removed", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineer: engineerId }));
    await setEngineerShare(db, id, 200);

    await removeCrewWithoutAccount(db, engineerId);
    const gig = await getGig(db, id);

    expect(gig?.engineerShare).toBeNull();
  });

  test("keeps the engineer's fixed share when merged into their account", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const engineerId = await createCrewWithoutAccount(db, userClaims().name);
    await updateTech(db, id, buildTechInput({ soundEngineer: engineerId }));
    await setEngineerShare(db, id, 200);

    await mergeIntoAccount(db, { engineerId, accountId: (await insertUser()).id });
    const gig = await getGig(db, id);

    expect(gig?.engineerShare).toBe(200);
  });
});
