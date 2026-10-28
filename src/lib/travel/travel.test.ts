import { describe, expect, test } from "vitest";

import { travelCost, tripOf } from "./travel";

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
