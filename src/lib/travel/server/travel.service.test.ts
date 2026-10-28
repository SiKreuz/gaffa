import { faker } from "@faker-js/faker";
import { describe, expect } from "vitest";

import { getGig } from "#lib/gig/server/gig.service.js";
import { buildCarInput, buildTravelInput, test } from "#lib/server/testing.js";

import { createCar } from "./car.service";
import { saveReturnRoute, saveRoute, updateTravel } from "./travel.service";

describe("travel service", () => {
  test("preselects the standard cars for a new gig", async ({ db, insertGig }) => {
    const bus = buildCarInput({ standard: true });
    const busId = await createCar(db, bus);
    await createCar(db, buildCarInput({ standard: false }));
    const { id } = await insertGig();

    const gig = await getGig(db, id);

    expect(gig?.travel.cars).toStrictEqual([{ id: busId, ...bus }]);
  });

  test("updates travel with people, fuel prices and cars", async ({ db, insertGig }) => {
    await createCar(db, buildCarInput({ standard: true }));
    const kombi = buildCarInput({ standard: false });
    const kombiId = await createCar(db, kombi);
    const { id } = await insertGig();
    const { carIds: _, ...travel } = buildTravelInput();

    await updateTravel(db, id, { ...travel, carIds: [kombiId, kombiId] });
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({ ...travel, cars: [{ id: kombiId, ...kombi }] });
  });

  test("stores the route there and back without touching the rest", async ({ db, insertGig }) => {
    const { id } = await insertGig();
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

    await saveRoute(db, id, there);
    await saveReturnRoute(db, id, back);
    const gig = await getGig(db, id);

    expect(gig?.travel).toStrictEqual({
      ...travel,
      ...there,
      returnKm: back.distanceKm,
      returnMin: back.durationMin,
      cars: [],
    });
  });
});

describe("travel service for unknown ids", () => {
  test("reports whether the gig exists", async ({ db, insertGig }) => {
    const { id } = await insertGig();
    const travel = buildTravelInput();

    const found = [
      await updateTravel(db, id, travel),
      await updateTravel(db, faker.string.uuid(), travel),
    ];

    expect(found).toStrictEqual([true, false]);
  });
});
