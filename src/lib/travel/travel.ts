import { formatNumber } from "#lib/format.js";
import { fuelTypes, keys } from "#lib/labels.js";
import type { FuelType } from "#lib/labels.js";
import type { Settings } from "#lib/settings/settings.types.js";

import type { GigTravel, TravelDefaults } from "./travel.types";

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

type TravelOverrides = {
  people?: number | null;
  petrolPrice: number | null;
  dieselPrice: number | null;
};

export type TravelSettings = Pick<Settings, "bandSize" | "petrolPrice" | "dieselPrice">;

export function effectiveTravelSettings(
  travel: TravelOverrides,
  settings: TravelSettings,
): { people: number; prices: FuelPrices } {
  return {
    people: travel.people ?? settings.bandSize,
    prices: {
      petrol: travel.petrolPrice ?? settings.petrolPrice,
      diesel: travel.dieselPrice ?? settings.dieselPrice,
    },
  };
}

export function fuelsInUse(cars: readonly { fuel: FuelType }[]): FuelType[] {
  if (cars.length === 0) return keys(fuelTypes);
  return [...new Set(cars.map((car) => car.fuel))];
}

export function scarceSeats(
  cars: readonly { seats: number | null }[],
  people: number,
): number | null {
  const seats = cars.reduce((sum, car) => sum + (car.seats ?? 0), 0);
  return seats > 0 && seats < people ? seats : null;
}

export type TravelDefaultsDraft = {
  people: number;
  carIds: string[];
  petrolPrice: string;
  dieselPrice: string;
};

export function travelDefaultsDraft(
  defaults: TravelDefaults,
  settings: TravelSettings,
): TravelDefaultsDraft {
  return {
    people: effectiveTravelSettings(defaults, settings).people,
    carIds: defaults.cars.map((car) => car.id),
    petrolPrice: formatNumber(defaults.petrolPrice),
    dieselPrice: formatNumber(defaults.dieselPrice),
  };
}

export function inheritTravel(own: GigTravel, tour: TravelDefaults | null): GigTravel {
  if (tour === null || own.ownTravel) return own;
  return {
    ...own,
    people: tour.people,
    petrolPrice: tour.petrolPrice,
    dieselPrice: tour.dieselPrice,
    cars: tour.cars,
  };
}

export type TravelValues = {
  people: number | null;
  petrolPrice: number | null;
  dieselPrice: number | null;
  carIds: string[];
};

export const noTravel: TravelValues = {
  people: null,
  petrolPrice: null,
  dieselPrice: null,
  carIds: [],
};

export function hasTravel(values: TravelValues): boolean {
  return (
    values.people !== null ||
    values.petrolPrice !== null ||
    values.dieselPrice !== null ||
    values.carIds.length > 0
  );
}

export function sameTravel(a: TravelValues, b: TravelValues): boolean {
  const carIds = new Set(a.carIds);
  return (
    a.people === b.people &&
    a.petrolPrice === b.petrolPrice &&
    a.dieselPrice === b.dieselPrice &&
    carIds.size === new Set(b.carIds).size &&
    b.carIds.every((id) => carIds.has(id))
  );
}
