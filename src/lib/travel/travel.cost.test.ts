import { describe, expect, test } from "vitest";

import { buildCar } from "#lib/testing/fixtures.js";

import { travelCost } from "./travel";

const prices = { petrol: 2, diesel: 2 };
const roundTrip = { distanceKm: 100, returnKm: 100, tolls: null };

describe("travelCost", () => {
  test("is unknown without a distance", () => {
    const cars = [buildCar()];

    expect(travelCost({ distanceKm: null, returnKm: null, tolls: null }, cars, prices)).toBeNull();
  });

  test("counts the round trip for every car with its own consumption plus tolls", () => {
    const cars = [buildCar({ consumption: 10 }), buildCar({ consumption: 5 })];

    expect(travelCost({ ...roundTrip, tolls: 15 }, cars, prices)).toBe(75);
  });

  test("prices every car by its fuel type", () => {
    const cars = [
      buildCar({ consumption: 10, fuel: "diesel" }),
      buildCar({ consumption: 5, fuel: "petrol" }),
    ];

    expect(travelCost(roundTrip, cars, { petrol: 2, diesel: 1.5 })).toBe(50);
  });

  test("is unknown while the return leg is missing", () => {
    const cars = [buildCar()];

    expect(travelCost({ ...roundTrip, returnKm: null }, cars, prices)).toBeNull();
  });

  test("adds every car's mileage rate for the whole distance", () => {
    const cars = [
      buildCar({ consumption: 10, ratePerKm: 0.3 }),
      buildCar({ consumption: 5, ratePerKm: null }),
    ];

    expect(travelCost(roundTrip, cars, prices)).toBe(120);
  });

  test("prices an electric car by its own electricity price per kWh", () => {
    const cars = [
      buildCar({ consumption: 20, fuel: "electric", electricityPrice: 0.4 }),
      buildCar({ consumption: 10, fuel: "diesel" }),
    ];

    expect(travelCost(roundTrip, cars, prices)).toBe(56);
  });

  test("charges an electric car without an electricity price only its mileage rate", () => {
    const cars = [
      buildCar({ consumption: 20, fuel: "electric", ratePerKm: 0.1, electricityPrice: null }),
    ];

    expect(travelCost(roundTrip, cars, prices)).toBe(20);
  });

  test("only counts tolls without cars", () => {
    expect(travelCost({ distanceKm: 50, returnKm: 50, tolls: 8 }, [], prices)).toBe(8);
  });
});
