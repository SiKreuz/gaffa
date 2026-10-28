import { describe, expect, test } from "vitest";

import { effectiveTravelSettings, fuelsInUse, scarceSeats, travelCost, tripOf } from "./travel";

const prices = { benzin: 2, diesel: 2 };

describe("travelCost", () => {
  test("is unknown without a distance", () => {
    const cars = [{ consumption: 10, fuel: "diesel" as const }];
    expect(travelCost({ distanceKm: null, returnKm: null, tolls: null }, cars, prices)).toBeNull();
  });

  test("counts the round trip for every car with its own consumption plus tolls", () => {
    const cars = [
      { consumption: 10, fuel: "diesel" as const },
      { consumption: 5, fuel: "diesel" as const },
    ];
    expect(travelCost({ distanceKm: 100, returnKm: 100, tolls: 15 }, cars, prices)).toBe(75);
  });

  test("prices every car by its fuel type", () => {
    const cars = [
      { consumption: 10, fuel: "diesel" as const },
      { consumption: 5, fuel: "benzin" as const },
    ];
    expect(
      travelCost({ distanceKm: 100, returnKm: 100, tolls: null }, cars, { benzin: 2, diesel: 1.5 }),
    ).toBe(50);
  });

  test("is unknown while the return leg is missing", () => {
    const cars = [{ consumption: 10, fuel: "diesel" as const }];
    expect(travelCost({ distanceKm: 100, returnKm: null, tolls: null }, cars, prices)).toBeNull();
  });

  test("only counts tolls without cars", () => {
    expect(travelCost({ distanceKm: 50, returnKm: 50, tolls: 8 }, [], prices)).toBe(8);
  });
});

describe("tripOf", () => {
  const gig = { distanceKm: 100, returnKm: 80, tolls: 5 };

  test("drives back the same way without a tour", () => {
    expect(tripOf(gig, null)).toStrictEqual({ distanceKm: 100, returnKm: 100, tolls: 5 });
  });

  test("drives on to the next tour stop without returning", () => {
    expect(tripOf(gig, { returnsHome: false })).toStrictEqual({
      distanceKm: 100,
      returnKm: 0,
      tolls: 5,
    });
  });

  test("drives home after the last tour stop", () => {
    expect(tripOf(gig, { returnsHome: true })).toStrictEqual({
      distanceKm: 100,
      returnKm: 80,
      tolls: 5,
    });
  });
});

describe("effectiveTravelSettings", () => {
  const settings = { bandSize: 4, petrolPrice: 1.8, dieselPrice: 1.6 };

  test.for([
    {
      name: "falls back to the settings when the gig leaves everything empty",
      travel: { people: null, petrolPrice: null, dieselPrice: null },
      expected: { people: 4, prices: { benzin: 1.8, diesel: 1.6 } },
    },
    {
      name: "keeps the gig's own values",
      travel: { people: 6, petrolPrice: 2.1, dieselPrice: 1.9 },
      expected: { people: 6, prices: { benzin: 2.1, diesel: 1.9 } },
    },
    {
      name: "mixes gig values and settings per field",
      travel: { people: null, petrolPrice: 2.1, dieselPrice: null },
      expected: { people: 4, prices: { benzin: 2.1, diesel: 1.6 } },
    },
    {
      name: "uses the band size when the gig has no people field",
      travel: { petrolPrice: null, dieselPrice: 1.5 },
      expected: { people: 4, prices: { benzin: 1.8, diesel: 1.5 } },
    },
  ])("$name", ({ travel, expected }) => {
    const effective = effectiveTravelSettings(travel, settings);

    expect(effective).toStrictEqual(expected);
  });
});

describe("fuelsInUse", () => {
  test.for([
    { name: "lists every fuel type without cars", cars: [], expected: ["diesel", "benzin"] },
    {
      name: "lists each fuel of the selected cars once",
      cars: [{ fuel: "benzin" as const }, { fuel: "benzin" as const }],
      expected: ["benzin"],
    },
    {
      name: "keeps the order of the selected cars",
      cars: [{ fuel: "benzin" as const }, { fuel: "diesel" as const }],
      expected: ["benzin", "diesel"],
    },
  ])("$name", ({ cars, expected }) => {
    const fuels = fuelsInUse(cars);

    expect(fuels).toStrictEqual(expected);
  });
});

describe("scarceSeats", () => {
  test.for([
    {
      name: "warns with the seats of cars too small for everyone",
      seats: [2, 3],
      people: 6,
      expected: 5,
    },
    { name: "stays quiet when the seats are enough", seats: [2, 3], people: 5, expected: null },
    { name: "stays quiet when no car has a seat count", seats: [null], people: 4, expected: null },
    { name: "counts a car without a seat count as zero", seats: [3, null], people: 4, expected: 3 },
    { name: "stays quiet without cars", seats: [], people: 4, expected: null },
  ])("$name", ({ seats, people, expected }) => {
    const result = scarceSeats(
      seats.map((count) => ({ seats: count })),
      people,
    );

    expect(result).toBe(expected);
  });
});
