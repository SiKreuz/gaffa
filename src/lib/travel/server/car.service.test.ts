import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { test } from "#lib/server/testing.js";

import type { CarInput } from "../car.schema";
import { createCar, deleteCar, listCars, updateCar } from "./car.service";

const bus: CarInput = {
  name: "Bandbus",
  consumption: 11,
  fuel: "diesel",
  seats: 8,
  standard: true,
};

describe("cars", () => {
  test("lists cars by name as DTOs", async ({ db }) => {
    const id = await createCar(db, bus);
    const small = { ...bus, name: "auto von Max", seats: null, standard: false };
    const smallId = await createCar(db, small);

    const cars = await listCars(db);

    expect(cars).toStrictEqual([
      { id: smallId, ...small },
      { id, ...bus },
    ]);
  });

  test("updates and deletes a car", async ({ db }) => {
    const id = await createCar(db, bus);

    await updateCar(db, id, { ...bus, consumption: 12, fuel: "benzin", standard: false });
    const updated = await listCars(db);
    await deleteCar(db, id);
    const remaining = await listCars(db);

    expect(updated).toStrictEqual([
      { id, ...bus, consumption: 12, fuel: "benzin", standard: false },
    ]);
    expect(remaining).toStrictEqual([]);
  });
});

describe("cars with unknown ids", () => {
  test("reports whether the car exists", async ({ db }) => {
    const id = await createCar(db, bus);
    const unknown = faker.string.uuid();

    const found = [await updateCar(db, id, bus), await updateCar(db, unknown, bus)];

    expect(found).toStrictEqual([true, false]);
  });
});
