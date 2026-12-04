import { faker } from "@faker-js/faker/locale/en";
import { describe, expect } from "vitest";

import type { GigBasicsInput } from "#lib/gig/gig.schema.js";
import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  buildCarInput,
  buildGigBasicsInput,
  buildTourInput,
  buildTourTravelInput,
  buildTravelInput,
  test,
} from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";
import { createTour, updateTourTravel } from "#lib/tour/server/tour.service.js";

import { createCar } from "./car.service";
import { saveReturnRoute, saveRoute, updateTravel } from "./travel.service";

describe("travel service", () => {
  test("starts a new gig without cars", async ({ db, insertGig }) => {
    await createCar(db, buildCarInput());
    const { id } = await insertGig();

    const gig = await getGig(db, id);

    expect(gig?.travel.cars).toStrictEqual([]);
  });

  test("updates travel with fuel prices and cars", async ({ db, insertGig }) => {
    await createCar(db, buildCarInput());
    const kombi = buildCarInput();
    const kombiId = await createCar(db, kombi);
    const { id } = await insertGig();
    const { carIds: _, ...travel } = buildTravelInput();

    await updateTravel(db, id, { ...travel, carIds: [kombiId, kombiId] });
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({
      ...travel,
      routeError: null,
      cars: [{ id: kombiId, ...kombi }],
      passengers: [],
    });
  });

  test("stores the route there and back without touching the rest", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const { id: venueId } = await insertVenue();
    const { id } = await insertGig({ venueId });
    const { carIds: _, ...travel } = buildTravelInput();
    await updateTravel(db, id, { ...travel, carIds: [] });
    const there = {
      distanceKm: faker.number.float({ max: 500, fractionDigits: 1 }),
      durationMin: faker.number.int(300),
    };
    const back = {
      distanceKm: faker.number.float({ max: 500, fractionDigits: 1 }),
      durationMin: faker.number.int(300),
    };

    await saveRoute(db, { id, venueId }, there);
    await saveReturnRoute(db, { id, venueId }, back);
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({
      ...travel,
      routeError: null,
      ...there,
      returnKm: back.distanceKm,
      returnMin: back.durationMin,
      cars: [],
      passengers: [],
    });
  });

  test("drops a route that was calculated for the gig's former venue", async ({
    db,
    insertGig,
    insertVenue,
  }) => {
    const { id: venueId } = await insertVenue();
    const { id } = await insertGig({ venueId });
    const route = {
      distanceKm: faker.number.float({ max: 500 }),
      durationMin: faker.number.int(300),
    };

    await saveRoute(db, { id, venueId: (await insertVenue()).id }, route);
    const gig = await getGig(db, id);

    expect(gig?.travel.distanceKm).toBeNull();
  });
});

async function insertTourStop(
  db: Db,
  insertGig: () => Promise<{ id: GigId } & Partial<GigBasicsInput>>,
) {
  const tourId = await createTour(db, buildTourInput());
  const carId = await createCar(db, buildCarInput());
  const tour = buildTourTravelInput({ carIds: [carId] });
  await updateTourTravel(db, tourId, tour);
  const { id, ...basics } = await insertGig();
  await updateBasics(db, id, buildGigBasicsInput({ ...basics, tourId }));
  return { id, tour };
}

describe("travel on a tour", () => {
  test("keeps the stored drive home when the form leaves it out", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const routed = buildTravelInput();
    await updateTravel(db, id, routed);
    const tolls = buildTravelInput({ returnKm: undefined, returnMin: undefined });

    await updateTravel(db, id, tolls);
    const gig = await getGig(db, id);

    expect(gig?.travel).toMatchObject({
      tolls: tolls.tolls,
      returnKm: routed.returnKm,
      returnMin: routed.returnMin,
    });
  });

  test("takes cars and prices from the tour and keeps the leg", async ({ db, insertGig }) => {
    const { id, tour } = await insertTourStop(db, insertGig);
    const ownCarId = await createCar(db, buildCarInput());
    const travel = buildTravelInput({ carIds: [ownCarId], ownTravel: false });

    await updateTravel(db, id, travel);
    const gig = await getGig(db, id);

    expect(gig?.travel).toMatchObject({
      distanceKm: travel.distanceKm,
      tolls: travel.tolls,
      petrolPrice: tour.petrolPrice,
      dieselPrice: tour.dieselPrice,
      ownTravel: false,
    });
    expect(gig?.travel.cars.map((car) => car.id)).toStrictEqual(tour.carIds);
  });

  test("keeps the gig's own values when it overrides the tour", async ({ db, insertGig }) => {
    const { id } = await insertTourStop(db, insertGig);
    const ownCar = buildCarInput();
    const ownCarId = await createCar(db, ownCar);
    const { carIds: _, ...travel } = buildTravelInput({ ownTravel: true });

    await updateTravel(db, id, { ...travel, carIds: [ownCarId] });
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({
      ...travel,
      routeError: null,
      cars: [{ id: ownCarId, ...ownCar }],
      passengers: [],
    });
  });

  test("clears the gig's own values while it follows the tour", async ({ db, insertGig }) => {
    const { id } = await insertTourStop(db, insertGig);
    const ownCarId = await createCar(db, buildCarInput());
    await updateTravel(db, id, buildTravelInput({ carIds: [ownCarId], ownTravel: true }));

    await updateTravel(db, id, buildTravelInput({ carIds: [ownCarId], ownTravel: false }));
    const row = await db.orm.Gig.where({ id }).include("cars").first();

    expect(row).toMatchObject({ petrolPrice: null, dieselPrice: null, cars: [] });
  });
});

describe("travel service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const travel = buildTravelInput();

    const found = [
      await updateTravel(db, id, travel),
      await updateTravel(db, fakeId("gig"), travel),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
