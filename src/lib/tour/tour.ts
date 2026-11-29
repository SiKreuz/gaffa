import type { GigStatus } from "#lib/enums.js";
import type { GigId, TourId, VenueId } from "#lib/ids.js";
import { fuelPrices, travelCost, tripOf } from "#lib/travel/travel.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import type { TourStop } from "./tour.types";

export type Stop = { id: GigId; date: string; status: GigStatus };

export const onRoute = (stop: Pick<Stop, "status">) =>
  stop.status === "pending" || stop.status === "confirmed";

export function orderStops<T extends Stop>(stops: readonly T[]): T[] {
  return stops
    .filter((stop) => onRoute(stop))
    .toSorted((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function legOf<T extends Stop>(stops: readonly T[], id: GigId) {
  const ordered = orderStops(stops);
  const index = ordered.findIndex((stop) => stop.id === id);
  if (index === -1) {
    return { from: null, returnsHome: true };
  }
  return { from: ordered[index - 1] ?? null, returnsHome: index === ordered.length - 1 };
}

type PlacedStop = Stop & { venueId: VenueId | null; tourId: TourId | null };

type RouteEnds = {
  fromId: GigId | null;
  fromVenueId: VenueId | null;
  venueId: VenueId | null;
  returnsHome: boolean;
};

function routeEnds(stops: readonly PlacedStop[]): Map<GigId, RouteEnds> {
  const runs = Map.groupBy(stops, (stop) => stop.tourId ?? stop.id);
  return new Map(
    [...runs.values()].flatMap((run) =>
      run.map((stop) => {
        const { from, returnsHome } = legOf(run, stop.id);
        const ends = { fromId: from?.id ?? null, fromVenueId: from?.venueId ?? null };
        return [stop.id, { ...ends, venueId: stop.venueId, returnsHome }] as const;
      }),
    ),
  );
}

export function staleRoutes(before: readonly PlacedStop[], after: readonly PlacedStop[]) {
  const was = routeEnds(before);
  const changes = [...routeEnds(after)].flatMap(([id, now]) => {
    const old = was.get(id);
    return old ? [{ id, old, now }] : [];
  });
  const moved = changes.filter(({ old, now }) => old.venueId !== now.venueId);
  const rerouted = changes.filter(
    ({ old, now }) =>
      old.venueId !== now.venueId ||
      old.fromId !== now.fromId ||
      old.fromVenueId !== now.fromVenueId,
  );
  return { legs: rerouted.map(({ id }) => id), returns: moved.map(({ id }) => id) };
}

export function routesTouching(stops: readonly PlacedStop[], place: VenueId | null) {
  const ends = [...routeEnds(stops)];
  const starts = (end: RouteEnds) =>
    place === null ? end.fromId === null : end.fromVenueId === place || end.venueId === place;
  const homeward = (end: RouteEnds) => end.returnsHome && (place === null || end.venueId === place);
  return {
    legs: ends.filter(([, end]) => starts(end)).map(([id]) => id),
    returns: ends.filter(([, end]) => homeward(end)).map(([id]) => id),
  };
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
