import { describe, expect } from "vitest";

import { buildCarInput, test } from "#lib/server/testing.js";
import { fakeId } from "#lib/testing/ids.js";

import { createCar, deleteCar, listCars, updateCar } from "./car.service";

describe("cars", () => {
  test("lists cars by name as DTOs", async ({ db }) => {
    const bus = buildCarInput({ name: "Bandbus" });
    const id = await createCar(db, bus);
    const small = buildCarInput({ name: "auto von Max", seats: null });
    const smallId = await createCar(db, small);

    const cars = await listCars(db);

    expect(cars).toStrictEqual([
      { id: smallId, ...small },
      { id, ...bus },
    ]);
  });

  test("updates and deletes a car", async ({ db }) => {
    const id = await createCar(db, buildCarInput());
    const changed = buildCarInput();

    await updateCar(db, id, changed);
    const updated = await listCars(db);
    await deleteCar(db, id);
    const remaining = await listCars(db);

    expect(updated).toStrictEqual([{ id, ...changed }]);
    expect(remaining).toStrictEqual([]);
  });

  test("keeps an electric car's electricity price", async ({ db }) => {
    const car = buildCarInput({ fuel: "electric", electricityPrice: 0.39 });
    const id = await createCar(db, car);

    const cars = await listCars(db);

    expect(cars).toStrictEqual([{ id, ...car }]);
  });
});

describe("cars with unknown ids", () => {
  test("reports whether the car exists", async ({ db }) => {
    const bus = buildCarInput();
    const id = await createCar(db, bus);
    const unknown = fakeId("car");

    const found = [await updateCar(db, id, bus), await updateCar(db, unknown, bus)];

    expect(found).toStrictEqual([true, false]);
  });
});
