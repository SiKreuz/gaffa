import type { FuelType } from "#lib/labels.js";

type Trip = { distanceKm: number | null; returnKm: number | null; tolls: number | null };
export type FuelPrices = Record<FuelType, number>;

export function travelCost(
  trip: Trip,
  cars: { consumption: number; fuel: FuelType }[],
  prices: FuelPrices,
): number | null {
  const { distanceKm, returnKm } = trip;
  if (distanceKm === null || returnKm === null) return null;
  const km = distanceKm + returnKm;
  const fuel = cars.reduce(
    (sum, car) => sum + ((km * car.consumption) / 100) * prices[car.fuel],
    0,
  );
  return Math.round((fuel + (trip.tolls ?? 0)) * 100) / 100;
}

export function tripOf(gig: Trip, leg: { returnsHome: boolean } | null): Trip {
  if (leg === null) return { ...gig, returnKm: gig.distanceKm };
  return leg.returnsHome ? gig : { ...gig, returnKm: 0 };
}
