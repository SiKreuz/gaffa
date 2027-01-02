import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { CarId, GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { buildCarInput, buildTechInput, buildTravelInput, test } from "#lib/server/testing.js";
import { updateTech } from "#lib/tech/server/tech.service.js";
import { fakeId } from "#lib/testing/ids.js";

import { createCar } from "./car.service";
import { leaveCar, removePassenger, takeSeat } from "./seat.service";
import { updateTravel } from "./travel.service";

function newCar(db: Db, seats: number | null = 5): Promise<CarId> {
  return createCar(db, buildCarInput({ seats }));
}

async function useCars(db: Db, gigId: GigId, carIds: CarId[]): Promise<void> {
  await updateTravel(db, gigId, buildTravelInput({ carIds, ownTravel: false }));
}

async function passengersOf(db: Db, gigId: GigId) {
  return (await getGig(db, gigId))?.travel.passengers;
}

describe("seat service", () => {
  test("seats a member and moves them on a switch", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const [van, golf] = [await newCar(db), await newCar(db)];
    await useCars(db, id, [van, golf]);

    const first = await takeSeat(db, { gigId: id, carId: van, userId: user.id });
    const second = await takeSeat(db, { gigId: id, carId: golf, userId: user.id });

    expect([first, second]).toStrictEqual(["seated", "seated"]);
    expect(await passengersOf(db, id)).toStrictEqual([{ carId: golf, userId: user.id }]);
  });

  test("refuses a full car unless an editor places someone", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const { id } = await insertGig();
    const [driver, user] = [await insertUser(), await insertUser()];
    const golf = await newCar(db, 1);
    await useCars(db, id, [golf]);
    await takeSeat(db, { gigId: id, carId: golf, userId: driver.id });
    const seat = { gigId: id, carId: golf, userId: user.id };

    const refused = await takeSeat(db, seat, { respectSeats: true });
    const forced = await takeSeat(db, seat);

    expect([refused, forced]).toStrictEqual(["full", "seated"]);
  });

  test("seats the gig's sound engineer but no other crew", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [engineer, other] = [await insertCrew(), await insertCrew()];
    await updateTech(db, id, buildTechInput({ soundEngineers: [engineer.id] }));
    const van = await newCar(db);
    await useCars(db, id, [van]);

    const results = [
      await takeSeat(db, { gigId: id, carId: van, userId: engineer.id }),
      await takeSeat(db, { gigId: id, carId: van, userId: other.id }),
    ];

    expect(results).toStrictEqual(["seated", "memberNotFound"]);
  });

  test("frees the former engineer's seat when the engineer changes", async ({
    db,
    insertGig,
    insertCrew,
  }) => {
    const { id } = await insertGig();
    const [former, next] = [await insertCrew(), await insertCrew()];
    await updateTech(db, id, buildTechInput({ soundEngineers: [former.id] }));
    const van = await newCar(db);
    await useCars(db, id, [van]);
    await takeSeat(db, { gigId: id, carId: van, userId: former.id });

    await updateTech(db, id, buildTechInput({ soundEngineers: [next.id] }));

    expect(await passengersOf(db, id)).toStrictEqual([]);
  });

  test("refuses a car the gig does not use", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    await useCars(db, id, [await newCar(db)]);
    const unused = await newCar(db);

    const result = await takeSeat(db, { gigId: id, carId: unused, userId: user.id });

    expect(result).toBe("notFound");
  });

  test("hides seats in a car the gig stops using", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const user = await insertUser();
    const van = await newCar(db);
    await useCars(db, id, [van]);
    await takeSeat(db, { gigId: id, carId: van, userId: user.id });

    await useCars(db, id, []);

    expect(await passengersOf(db, id)).toStrictEqual([]);
  });

  test("leaves and removes idempotently", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [user, other] = [await insertUser(), await insertUser()];
    const van = await newCar(db);
    await useCars(db, id, [van]);
    await takeSeat(db, { gigId: id, carId: van, userId: user.id });
    await takeSeat(db, { gigId: id, carId: van, userId: other.id });

    await leaveCar(db, { gigId: id, userId: user.id });
    await leaveCar(db, { gigId: id, userId: user.id });
    await removePassenger(db, { gigId: id, carId: van, userId: other.id });

    expect(await passengersOf(db, id)).toStrictEqual([]);
  });

  test("reports an unknown gig", async ({ db, insertUser }) => {
    const user = await insertUser();

    const result = await takeSeat(db, {
      gigId: fakeId("gig"),
      carId: fakeId("car"),
      userId: user.id,
    });

    expect(result).toBe("notFound");
  });
});
