import { describe, expect, test } from "vitest";

import { buildCar, buildGigTravel, buildTravelDefaults } from "#lib/testing/fixtures.js";

import {
  effectiveTravelSettings,
  fuelsInUse,
  hasTravel,
  inheritTravel,
  noTravel,
  sameTravel,
  scarceSeats,
  travelCost,
  travelDefaultsDraft,
  tripOf,
} from "./travel";

const prices = { petrol: 2, diesel: 2 };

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
      { consumption: 5, fuel: "petrol" as const },
    ];
    expect(
      travelCost({ distanceKm: 100, returnKm: 100, tolls: null }, cars, { petrol: 2, diesel: 1.5 }),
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
      expected: { people: 4, prices: { petrol: 1.8, diesel: 1.6 } },
    },
    {
      name: "keeps the gig's own values",
      travel: { people: 6, petrolPrice: 2.1, dieselPrice: 1.9 },
      expected: { people: 6, prices: { petrol: 2.1, diesel: 1.9 } },
    },
    {
      name: "mixes gig values and settings per field",
      travel: { people: null, petrolPrice: 2.1, dieselPrice: null },
      expected: { people: 4, prices: { petrol: 2.1, diesel: 1.6 } },
    },
    {
      name: "uses the band size when the gig has no people field",
      travel: { petrolPrice: null, dieselPrice: 1.5 },
      expected: { people: 4, prices: { petrol: 1.8, diesel: 1.5 } },
    },
  ])("$name", ({ travel, expected }) => {
    const effective = effectiveTravelSettings(travel, settings);

    expect(effective).toStrictEqual(expected);
  });
});

describe("fuelsInUse", () => {
  test.for([
    { name: "lists every fuel type without cars", cars: [], expected: ["diesel", "petrol"] },
    {
      name: "lists each fuel of the selected cars once",
      cars: [{ fuel: "petrol" as const }, { fuel: "petrol" as const }],
      expected: ["petrol"],
    },
    {
      name: "keeps the order of the selected cars",
      cars: [{ fuel: "petrol" as const }, { fuel: "diesel" as const }],
      expected: ["petrol", "diesel"],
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

describe("travelDefaultsDraft", () => {
  const settings = { bandSize: 4, petrolPrice: 1.8, dieselPrice: 1.7 };

  test("starts with the band size and empty prices when nothing is set", () => {
    const draft = travelDefaultsDraft(buildTravelDefaults(), settings);

    expect(draft).toStrictEqual({ people: 4, carIds: [], petrolPrice: "", dieselPrice: "" });
  });

  test("formats the stored values for the form", () => {
    const car = buildCar();
    const defaults = buildTravelDefaults({ people: 6, dieselPrice: 1.65, cars: [car] });

    const draft = travelDefaultsDraft(defaults, settings);

    expect(draft).toStrictEqual({
      people: 6,
      carIds: [car.id],
      petrolPrice: "",
      dieselPrice: "1,65",
    });
  });
});

describe("inheritTravel", () => {
  const own = buildGigTravel({ distanceKm: 120, people: 3, dieselPrice: 1.5, cars: [buildCar()] });
  const tour = buildTravelDefaults({ people: 5, petrolPrice: 1.9, cars: [buildCar()] });

  test("takes cars, people and prices from the tour and keeps the leg", () => {
    const travel = inheritTravel(own, tour);

    expect(travel).toStrictEqual({ ...own, ...tour });
  });

  test("keeps the gig's own values when it overrides the tour", () => {
    const travel = inheritTravel({ ...own, ownTravel: true }, tour);

    expect(travel).toStrictEqual({ ...own, ownTravel: true });
  });

  test("keeps the gig's own values without a tour", () => {
    const travel = inheritTravel(own, null);

    expect(travel).toStrictEqual(own);
  });
});

describe("hasTravel", () => {
  test.for([
    { name: "nothing set", values: noTravel, expected: false },
    { name: "people", values: { ...noTravel, people: 5 }, expected: true },
    { name: "a petrol price", values: { ...noTravel, petrolPrice: 1.9 }, expected: true },
    { name: "a diesel price", values: { ...noTravel, dieselPrice: 1.7 }, expected: true },
    { name: "a car", values: { ...noTravel, carIds: ["bus"] }, expected: true },
  ])("is $expected with $name", ({ values, expected }) => {
    expect(hasTravel(values)).toBe(expected);
  });
});

describe("sameTravel", () => {
  const values = { people: 5, petrolPrice: 1.9, dieselPrice: null, carIds: ["bus", "golf"] };

  test.for([
    {
      name: "the cars in another order",
      other: { ...values, carIds: ["golf", "bus"] },
      expected: true,
    },
    { name: "other people", other: { ...values, people: 4 }, expected: false },
    { name: "another petrol price", other: { ...values, petrolPrice: 1.8 }, expected: false },
    { name: "another diesel price", other: { ...values, dieselPrice: 1.7 }, expected: false },
    { name: "fewer cars", other: { ...values, carIds: ["bus"] }, expected: false },
    { name: "other cars", other: { ...values, carIds: ["bus", "van"] }, expected: false },
  ])("is $expected with $name", ({ other, expected }) => {
    expect(sameTravel(values, other)).toBe(expected);
  });
});
