import { countable } from "#lib/countable.js";
import { fuelTypes } from "#lib/enums.js";
import type { FuelType, GigStatus } from "#lib/enums.js";
import type { Formatter } from "#lib/format.js";
import type { CarId } from "#lib/ids.js";
import type { Settings } from "#lib/settings/settings.types.js";
import { postalAddress } from "#lib/venue/venue.js";

import type { GigTravel, TravelDefaults } from "./travel.types";

type Trip = { distanceKm: number | null; returnKm: number | null; tolls: number | null };
type CombustionFuel = Exclude<FuelType, "electric">;
export type FuelPrices = Record<CombustionFuel, number>;
type TravelCar = {
  consumption: number;
  fuel: FuelType;
  ratePerKm: number | null;
  electricityPrice: number | null;
};

export function burnsFuel(fuel: FuelType): fuel is CombustionFuel {
  return fuel !== "electric";
}

export const routedStatuses = ["requested", "pending", "confirmed"] as const satisfies GigStatus[];

export function travelCost(
  trip: Trip,
  cars: readonly TravelCar[],
  prices: FuelPrices,
): number | null {
  const { distanceKm, returnKm } = trip;
  if (distanceKm === null || returnKm === null) {
    return null;
  }
  const km = distanceKm + returnKm;
  const carCost = cars.reduce(
    (sum, car) =>
      sum + ((km * car.consumption) / 100) * energyPrice(car, prices) + km * (car.ratePerKm ?? 0),
    0,
  );
  return countable(Math.round((carCost + (trip.tolls ?? 0)) * 100) / 100);
}

function energyPrice(car: TravelCar, prices: FuelPrices): number {
  return burnsFuel(car.fuel) ? prices[car.fuel] : (car.electricityPrice ?? 0);
}

export function tripOf(gig: Trip, leg: { returnsHome: boolean } | null): Trip {
  if (leg === null) {
    return { ...gig, returnKm: gig.distanceKm };
  }
  return leg.returnsHome ? gig : { ...gig, returnKm: 0 };
}

type RouteState = {
  hasVenue: boolean;
  distanceKm: number | null;
  returnKm: number | null;
  returnsHome: boolean;
};

export function needsRoute(gig: RouteState): boolean {
  return gig.hasVenue && (gig.distanceKm === null || (gig.returnsHome && gig.returnKm === null));
}

type PriceOverrides = { petrolPrice: number | null; dieselPrice: number | null };

export type TravelSettings = Pick<Settings, "petrolPrice" | "dieselPrice">;

export function fuelPrices(travel: PriceOverrides, settings: TravelSettings): FuelPrices {
  return {
    petrol: travel.petrolPrice ?? settings.petrolPrice,
    diesel: travel.dieselPrice ?? settings.dieselPrice,
  };
}

export function fuelsInUse(cars: readonly { fuel: FuelType }[]): CombustionFuel[] {
  if (cars.length === 0) {
    return fuelTypes.filter((fuel) => burnsFuel(fuel));
  }
  return [...new Set(cars.map((car) => car.fuel).filter((fuel) => burnsFuel(fuel)))];
}

export function scarceSeats(
  cars: readonly { seats: number | null }[],
  people: number,
): number | null {
  const seats = cars.reduce((sum, car) => sum + (car.seats ?? 0), 0);
  return seats > 0 && seats < people ? seats : null;
}

export type TravelDefaultsDraft = {
  carIds: CarId[];
  petrolPrice: string;
  dieselPrice: string;
};

export function travelDefaultsDraft(
  defaults: TravelDefaults,
  number: Formatter["number"],
): TravelDefaultsDraft {
  return {
    carIds: defaults.cars.map((car) => car.id),
    petrolPrice: number(defaults.petrolPrice),
    dieselPrice: number(defaults.dieselPrice),
  };
}

export function inheritTravel(own: GigTravel, tour: TravelDefaults | null): GigTravel {
  if (tour === null || own.ownTravel) {
    return own;
  }
  return {
    ...own,
    petrolPrice: tour.petrolPrice,
    dieselPrice: tour.dieselPrice,
    cars: tour.cars,
  };
}

export type TravelValues = {
  petrolPrice: number | null;
  dieselPrice: number | null;
  carIds: CarId[];
};

export const noTravel: TravelValues = {
  petrolPrice: null,
  dieselPrice: null,
  carIds: [],
};

export function hasTravel(values: TravelValues): boolean {
  return values.petrolPrice !== null || values.dieselPrice !== null || values.carIds.length > 0;
}

export function sameTravel(a: TravelValues, b: TravelValues): boolean {
  const carIds = new Set(a.carIds);
  return (
    a.petrolPrice === b.petrolPrice &&
    a.dieselPrice === b.dieselPrice &&
    carIds.size === new Set(b.carIds).size &&
    b.carIds.every((id) => carIds.has(id))
  );
}

type Destination = { name: string; address: string; postalCode: string; city: string };

export function routeDestination(venue: Destination | null): string {
  return venue ? [venue.name, postalAddress(venue)].filter(Boolean).join(", ") : "";
}
