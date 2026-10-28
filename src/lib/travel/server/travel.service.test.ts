import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { test } from "#lib/server/testing.js";

import type { CarInput } from "../car.schema";
import type { TravelInput } from "../travel.schema";
import { createCar } from "./car.service";
import { saveReturnRoute, saveRoute, updateTravel } from "./travel.service";

const bus: CarInput = { name: "Bus", consumption: 10, fuel: "diesel", seats: 8, standard: true };
const kombi: CarInput = {
  name: "Kombi",
  consumption: 6,
  fuel: "benzin",
  seats: 5,
  standard: false,
};

const travel: Omit<TravelInput, "carIds"> = {
  distanceKm: 120,
  durationMin: 90,
  returnKm: 110,
  returnMin: 80,
  people: 3,
  petrolPrice: 1.85,
  dieselPrice: 1.65,
  tolls: 5,
};

describe("travel service", () => {
  test("preselects the standard cars for a new gig", async ({ db, insertGig }) => {
    const busId = await createCar(db, bus);
    await createCar(db, kombi);
    const { id } = await insertGig();

    const gig = await getGig(db, id);

    expect(gig?.travel.cars).toStrictEqual([{ id: busId, ...bus }]);
  });

  test("updates travel with people, fuel prices and cars", async ({ db, insertGig }) => {
    await createCar(db, bus);
    const kombiId = await createCar(db, kombi);
    const { id } = await insertGig();

    await updateTravel(db, id, { ...travel, carIds: [kombiId, kombiId] });
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({ ...travel, cars: [{ id: kombiId, ...kombi }] });
  });

  test("stores the route there and back without touching the rest", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    await updateTravel(db, id, { ...travel, carIds: [] });

    await saveRoute(db, id, { distanceKm: 42.5, durationMin: 35 });
    await saveReturnRoute(db, id, { distanceKm: 40, durationMin: 33 });
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({
      ...travel,
      distanceKm: 42.5,
      durationMin: 35,
      returnKm: 40,
      returnMin: 33,
      cars: [],
    });
  });
});

describe("travel service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();

    const found = [
      await updateTravel(db, id, { ...travel, carIds: [] }),
      await updateTravel(db, faker.string.uuid(), { ...travel, carIds: [] }),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
