import { describe, expect, test } from "vitest";

import { formatter } from "#lib/format.js";
import { buildCar, buildGigTravel, buildTravelDefaults } from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import {
  fuelPrices,
  fuelsInUse,
  hasTravel,
  inheritTravel,
  needsRoute,
  noTravel,
  routeDestination,
  sameTravel,
  scarceSeats,
  travelCost,
  travelDefaultsDraft,
  tripOf,
} from "./travel";

const prices = { petrol: 2, diesel: 2 };

describe("travelCost", () => {
  test("is unknown without a distance", () => {
    const cars = [{ consumption: 10, fuel: "diesel" as const, ratePerKm: null }];
    expect(travelCost({ distanceKm: null, returnKm: null, tolls: null }, cars, prices)).toBeNull();
  });

  test("counts the round trip for every car with its own consumption plus tolls", () => {
    const cars = [
      { consumption: 10, fuel: "diesel" as const, ratePerKm: null },
      { consumption: 5, fuel: "diesel" as const, ratePerKm: null },
    ];
    expect(travelCost({ distanceKm: 100, returnKm: 100, tolls: 15 }, cars, prices)).toBe(75);
  });

  test("prices every car by its fuel type", () => {
    const cars = [
      { consumption: 10, fuel: "diesel" as const, ratePerKm: null },
      { consumption: 5, fuel: "petrol" as const, ratePerKm: null },
    ];
    expect(
      travelCost({ distanceKm: 100, returnKm: 100, tolls: null }, cars, { petrol: 2, diesel: 1.5 }),
    ).toBe(50);
  });

  test("is unknown while the return leg is missing", () => {
    const cars = [{ consumption: 10, fuel: "diesel" as const, ratePerKm: null }];
    expect(travelCost({ distanceKm: 100, returnKm: null, tolls: null }, cars, prices)).toBeNull();
  });

  test("adds every car's mileage rate for the whole distance", () => {
    const cars = [
      { consumption: 10, fuel: "diesel" as const, ratePerKm: 0.3 },
      { consumption: 5, fuel: "diesel" as const, ratePerKm: null },
    ];
    expect(travelCost({ distanceKm: 100, returnKm: 100, tolls: null }, cars, prices)).toBe(120);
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

describe("fuelPrices", () => {
  const settings = { petrolPrice: 1.8, dieselPrice: 1.6 };

  test.for([
    {
      name: "falls back to the settings when the gig leaves both empty",
      travel: { petrolPrice: null, dieselPrice: null },
      expected: { petrol: 1.8, diesel: 1.6 },
    },
    {
      name: "keeps the gig's own prices",
      travel: { petrolPrice: 2.1, dieselPrice: 1.9 },
      expected: { petrol: 2.1, diesel: 1.9 },
    },
    {
      name: "mixes gig prices and settings per fuel",
      travel: { petrolPrice: 2.1, dieselPrice: null },
      expected: { petrol: 2.1, diesel: 1.6 },
    },
  ])("$name", ({ travel, expected }) => {
    const effective = fuelPrices(travel, settings);

    expect(effective).toStrictEqual(expected);
  });
});

describe("fuelsInUse", () => {
  test.for([
    { name: "lists every fuel type without cars", cars: [], expected: ["diesel", "petrol"] },
    {
      name: "lists each fuel of the selected cars once",
      cars: [
        { fuel: "petrol" as const, ratePerKm: null },
        { fuel: "petrol" as const, ratePerKm: null },
      ],
      expected: ["petrol"],
    },
    {
      name: "keeps the order of the selected cars",
      cars: [
        { fuel: "petrol" as const, ratePerKm: null },
        { fuel: "diesel" as const, ratePerKm: null },
      ],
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
  test("starts with no cars and empty prices when nothing is set", () => {
    const draft = travelDefaultsDraft(buildTravelDefaults(), formatter("de").number);

    expect(draft).toStrictEqual({ carIds: [], petrolPrice: "", dieselPrice: "" });
  });

  test.for([
    ["de", "1,65"],
    ["en", "1.65"],
  ] as const)("formats the stored values for the form in %s", ([locale, dieselPrice]) => {
    const car = buildCar();
    const defaults = buildTravelDefaults({ dieselPrice: 1.65, cars: [car] });

    const draft = travelDefaultsDraft(defaults, formatter(locale).number);

    expect(draft).toStrictEqual({ carIds: [car.id], petrolPrice: "", dieselPrice });
  });
});

describe("inheritTravel", () => {
  const own = buildGigTravel({ distanceKm: 120, dieselPrice: 1.5, cars: [buildCar()] });
  const tour = buildTravelDefaults({ petrolPrice: 1.9, cars: [buildCar()] });

  test("takes cars and prices from the tour and keeps the leg", () => {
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

const [bus, golf, van] = [fakeId("car"), fakeId("car"), fakeId("car")];

describe("hasTravel", () => {
  test.for([
    { name: "nothing set", values: noTravel, expected: false },
    { name: "a petrol price", values: { ...noTravel, petrolPrice: 1.9 }, expected: true },
    { name: "a diesel price", values: { ...noTravel, dieselPrice: 1.7 }, expected: true },
    { name: "a car", values: { ...noTravel, carIds: [bus] }, expected: true },
  ])("is $expected with $name", ({ values, expected }) => {
    expect(hasTravel(values)).toBe(expected);
  });
});

describe("sameTravel", () => {
  const values = { petrolPrice: 1.9, dieselPrice: null, carIds: [bus, golf] };

  test.for([
    {
      name: "the cars in another order",
      other: { ...values, carIds: [golf, bus] },
      expected: true,
    },
    { name: "another petrol price", other: { ...values, petrolPrice: 1.8 }, expected: false },
    { name: "another diesel price", other: { ...values, dieselPrice: 1.7 }, expected: false },
    { name: "fewer cars", other: { ...values, carIds: [bus] }, expected: false },
    { name: "other cars", other: { ...values, carIds: [bus, van] }, expected: false },
  ])("is $expected with $name", ({ other, expected }) => {
    expect(sameTravel(values, other)).toBe(expected);
  });
});

describe("routeDestination", () => {
  test.for([
    {
      venue: { name: "Roxy", address: "Hauptstr. 1", postalCode: "89073", city: "Ulm" },
      expected: "Roxy, Hauptstr. 1, 89073 Ulm",
    },
    { venue: { name: "Roxy", address: "", postalCode: "", city: "Ulm" }, expected: "Roxy, Ulm" },
    { venue: null, expected: "" },
  ])("drives to $expected", ({ venue, expected }) => {
    const destination = routeDestination(venue);

    expect(destination).toBe(expected);
  });
});

describe("needsRoute", () => {
  test.for([
    {
      case: "no venue",
      hasVenue: false,
      distanceKm: null,
      returnKm: null,
      returnsHome: true,
      needed: false,
    },
    {
      case: "no leg yet",
      hasVenue: true,
      distanceKm: null,
      returnKm: 10,
      returnsHome: false,
      needed: true,
    },
    {
      case: "a leg and no way home needed",
      hasVenue: true,
      distanceKm: 10,
      returnKm: null,
      returnsHome: false,
      needed: false,
    },
    {
      case: "the way home missing",
      hasVenue: true,
      distanceKm: 10,
      returnKm: null,
      returnsHome: true,
      needed: true,
    },
    {
      case: "both stored",
      hasVenue: true,
      distanceKm: 10,
      returnKm: 12,
      returnsHome: true,
      needed: false,
    },
  ])("is $needed with $case", ({ needed, ...gig }) => {
    expect(needsRoute(gig)).toBe(needed);
  });
});
