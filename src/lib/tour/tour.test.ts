import { describe, expect, test } from "vitest";

import { buildCar } from "#lib/testing/fixtures.js";
import { buildTourStop } from "#lib/testing/tourFixtures.js";

import { legOf, orderStops, tourLegs, tourTotals } from "./tour";
import type { Stop } from "./tour";
import type { TourStop } from "./tour.types";

const stops = [
  { id: "c", date: "2026-11-03", status: "confirmed" as const },
  { id: "a2", date: "2026-11-01", status: "pending" as const },
  { id: "a1", date: "2026-11-01", status: "confirmed" as const },
];

describe("orderStops", () => {
  test("orders by date, then by creation", () => {
    expect(orderStops(stops).map((stop) => stop.id)).toStrictEqual(["a1", "a2", "c"]);
  });

  test("leaves declined and cancelled gigs off the route", () => {
    const withClosed = [
      ...stops,
      { id: "b", date: "2026-11-02", status: "declined" as const },
      { id: "d", date: "2026-11-04", status: "cancelled" as const },
    ];

    const route = orderStops(withClosed).map((stop) => stop.id);

    expect(route).toStrictEqual(["a1", "a2", "c"]);
  });
});

describe("legOf", () => {
  test("starts the first stop at home", () => {
    expect(legOf(stops, "a1")).toStrictEqual({ from: null, returnsHome: false });
  });

  test("arrives from the previous stop", () => {
    expect(legOf(stops, "a2")).toStrictEqual({
      from: { id: "a1", date: "2026-11-01", status: "confirmed" },
      returnsHome: false,
    });
  });

  test("drives home from the last open stop, skipping a cancelled one", () => {
    const cancelled = { id: "z", date: "2026-11-09", status: "cancelled" as const };

    const leg = legOf([...stops, cancelled], "c");

    expect(leg.returnsHome).toBe(true);
  });

  test("drives home after the last stop", () => {
    expect(legOf(stops, "c")).toStrictEqual({
      from: { id: "a2", date: "2026-11-01", status: "pending" },
      returnsHome: true,
    });
  });

  test("drives home after a tour with a single stop", () => {
    expect(legOf([{ id: "x", date: "2026-11-01", status: "confirmed" }], "x")).toStrictEqual({
      from: null,
      returnsHome: true,
    });
  });
});

const settings = { petrolPrice: 2, dieselPrice: 1.5 };
const van = buildCar({ consumption: 10, fuel: "diesel" });

const tourStop = (overrides: Pick<Stop, "id" | "date"> & Partial<TourStop>): TourStop =>
  buildTourStop({ cars: [van], ...overrides });

describe("tourLegs", () => {
  const solo = tourStop({ id: "a", date: "2026-11-01", distanceKm: 100, returnKm: 100, tolls: 10 });
  const first = tourStop({ id: "a", date: "2026-11-01", distanceKm: 100, returnKm: 999 });
  const last = tourStop({ id: "b", date: "2026-11-02", distanceKm: 50, returnKm: 80 });
  const ownPrice = tourStop({
    id: "a",
    date: "2026-11-01",
    distanceKm: 100,
    returnKm: 100,
    dieselPrice: 2,
  });
  const noReturn = tourStop({ id: "a", date: "2026-11-01", distanceKm: 100 });

  test.for([
    {
      name: "starts at home and drives home on a single-stop tour",
      tour: [solo],
      expected: [{ stop: solo, from: null, returnsHome: true, cost: 40 }],
    },
    {
      name: "drives on without the return leg until the last stop",
      tour: [last, first],
      expected: [
        { stop: first, from: null, returnsHome: false, cost: 15 },
        { stop: last, from: first, returnsHome: true, cost: 19.5 },
      ],
    },
    {
      name: "prices fuel with the stop's own price before the settings",
      tour: [ownPrice],
      expected: [{ stop: ownPrice, from: null, returnsHome: true, cost: 40 }],
    },
    {
      name: "leaves the cost unknown while the last stop lacks the drive home",
      tour: [noReturn],
      expected: [{ stop: noReturn, from: null, returnsHome: true, cost: null }],
    },
  ])("$name", ({ tour, expected }) => {
    const legs = tourLegs(tour, settings);

    expect(legs).toStrictEqual(expected);
  });
});

describe("tourTotals", () => {
  test.for([
    {
      name: "adds every arrival and only the last drive home",
      legs: [
        { stop: { distanceKm: 100, returnKm: 999 }, returnsHome: false, cost: 15 },
        { stop: { distanceKm: 50, returnKm: 80 }, returnsHome: true, cost: 19.5 },
      ],
      expected: { km: 230, cost: 34.5, complete: true },
    },
    {
      name: "counts missing distances as zero and marks the cost incomplete",
      legs: [
        { stop: { distanceKm: 100, returnKm: null }, returnsHome: false, cost: 15 },
        { stop: { distanceKm: null, returnKm: null }, returnsHome: true, cost: null },
      ],
      expected: { km: 100, cost: 15, complete: false },
    },
    {
      name: "is zero and complete for a tour without stops",
      legs: [],
      expected: { km: 0, cost: 0, complete: true },
    },
  ])("$name", ({ legs, expected }) => {
    const totals = tourTotals(legs);

    expect(totals).toStrictEqual(expected);
  });
});
