import { assert, describe, expect, vi } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import { putOnTour } from "#lib/server/financeTesting.js";
import { callAs } from "#lib/server/mcpTesting.js";
import { buildCarInput, buildTravelInput, test } from "#lib/server/testing.js";
import { createCar } from "#lib/travel/server/car.service.js";
import { updateTravel } from "#lib/travel/server/travel.service.js";

vi.mock(import("#lib/travel/server/autoRoute.js"), () => ({
  updateRoutes: vi.fn<() => Promise<undefined>>(),
}));

const call = (db: Db, args: object) => callAs(db, ["logistics"], "set_gig_travel", args);

describe("set_gig_travel", () => {
  test("picks the cars and keeps the fuel prices", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const travel = buildTravelInput();
    await updateTravel(db, id, travel);
    const carId = await createCar(db, buildCarInput());

    const saved = await call(db, { gigId: id, carIds: [carId] });

    assert(saved.ok);
    const gig = await getGig(db, id);
    expect(gig?.travel.cars.map((car) => car.id)).toStrictEqual([carId]);
    expect(gig?.travel).toMatchObject({
      petrolPrice: travel.petrolPrice,
      dieselPrice: travel.dieselPrice,
      tolls: travel.tolls,
    });
  });

  test("seats people in a car, past its seats", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const carId = await createCar(db, buildCarInput({ seats: 1 }));
    const [driver, passenger] = [await insertUser(), await insertUser()];
    const seats = [driver, passenger].map((person) => ({ carId, userId: person.id }));

    const saved = await call(db, { gigId: id, carIds: [carId], seats });

    assert(saved.ok);
    expect((await getGig(db, id))?.travel.passengers).toHaveLength(2);
  });

  test("replaces the seating", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const carId = await createCar(db, buildCarInput());
    const [first, second] = [await insertUser(), await insertUser()];
    await call(db, { gigId: id, carIds: [carId], seats: [{ carId, userId: first.id }] });

    const saved = await call(db, { gigId: id, seats: [{ carId, userId: second.id }] });

    assert(saved.ok);
    expect((await getGig(db, id))?.travel.passengers).toStrictEqual([{ carId, userId: second.id }]);
  });

  test("refuses a seat in a car the gig doesn't use", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const carId = await createCar(db, buildCarInput());
    const user = await insertUser();

    const saved = await call(db, { gigId: id, seats: [{ carId, userId: user.id }] });

    assert(!saved.ok);
    expect(saved.error).toContain("carIds");
  });

  test("refuses a viewer", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await callAs(db, [], "set_gig_travel", { gigId: id, tolls: 5 });

    expect(saved.ok).toBe(false);
  });

  test("refuses cars for a tour gig that travels with its tour", async ({ db, insertGig }) => {
    const gig = await insertGig();
    await putOnTour(db, [gig]);
    const carId = await createCar(db, buildCarInput());

    const saved = await call(db, { gigId: gig.id, carIds: [carId] });

    assert(!saved.ok);
    expect(saved.error).toContain("ownTravel");
  });

  test("gives a tour gig its own cars with ownTravel", async ({ db, insertGig }) => {
    const gig = await insertGig();
    await putOnTour(db, [gig]);
    const carId = await createCar(db, buildCarInput());

    const saved = await call(db, { gigId: gig.id, carIds: [carId], ownTravel: true });

    assert(saved.ok);
    expect((await getGig(db, gig.id))?.travel).toMatchObject({
      ownTravel: true,
      cars: [{ id: carId }],
    });
  });

  test("keeps ownTravel off for a gig without a tour", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const saved = await call(db, { gigId: id, ownTravel: true });

    assert(saved.ok);
    expect((await getGig(db, id))?.travel.ownTravel).toBe(false);
  });

  test("refuses a person in two cars", async ({ db, insertGig, insertUser }) => {
    const { id } = await insertGig();
    const [first, second] = [
      await createCar(db, buildCarInput()),
      await createCar(db, buildCarInput()),
    ];
    const user = await insertUser();

    const saved = await call(db, {
      gigId: id,
      carIds: [first, second],
      seats: [first, second].map((carId) => ({ carId, userId: user.id })),
    });

    assert(!saved.ok);
    expect((await getGig(db, id))?.travel.cars).toStrictEqual([]);
  });
});
