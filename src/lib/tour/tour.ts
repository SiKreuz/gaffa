import type { GigStatus } from "#lib/enums.js";
import { fuelPrices, travelCost, tripOf } from "#lib/travel/travel.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import type { TourStop } from "./tour.types";

export type Stop = { id: string; date: string; status: GigStatus };

const onRoute = (stop: Stop) => stop.status === "pending" || stop.status === "confirmed";

export function orderStops<T extends Stop>(stops: readonly T[]): T[] {
  return stops
    .filter((stop) => onRoute(stop))
    .toSorted((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function legOf<T extends Stop>(stops: readonly T[], id: string) {
  const ordered = orderStops(stops);
  const index = ordered.findIndex((stop) => stop.id === id);
  return { from: ordered[index - 1] ?? null, returnsHome: index === ordered.length - 1 };
}

export type PlannedLeg = {
  stop: TourStop;
  from: TourStop | null;
  returnsHome: boolean;
  cost: number | null;
};

export function tourLegs(stops: readonly TourStop[], settings: TravelSettings): PlannedLeg[] {
  return orderStops(stops).map((stop) => {
    const { from, returnsHome } = legOf(stops, stop.id);
    const cost = travelCost(tripOf(stop, { returnsHome }), stop.cars, fuelPrices(stop, settings));
    return { stop, from, returnsHome, cost };
  });
}

type LegDistance = {
  stop: { distanceKm: number | null; returnKm: number | null };
  returnsHome: boolean;
  cost: number | null;
};

export function tourTotals(legs: readonly LegDistance[]) {
  return {
    km: legs.reduce(
      (sum, leg) =>
        sum + (leg.stop.distanceKm ?? 0) + (leg.returnsHome ? (leg.stop.returnKm ?? 0) : 0),
      0,
    ),
    cost: legs.reduce((sum, leg) => sum + (leg.cost ?? 0), 0),
    complete: legs.every((leg) => leg.cost !== null),
  };
}
