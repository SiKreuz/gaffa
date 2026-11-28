import type { Models, Scalars } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import { currentPassengers } from "../seats";
import { inheritTravel } from "../travel";
import { gigTravelSchema, travelDefaultsSchema } from "../travel.types";
import type { GigTravel, TravelDefaults } from "../travel.types";
import { toCar } from "./car.mapper";

type CarLinkRow = { car: Scalars<Models.Car> };

type TravelRow = Pick<
  Scalars<Models.Gig>,
  | "distanceKm"
  | "durationMin"
  | "returnKm"
  | "returnMin"
  | "routeError"
  | "petrolPrice"
  | "dieselPrice"
  | "tolls"
  | "ownTravel"
> & {
  cars: CarLinkRow[];
  passengers?: Pick<Scalars<Models.CarPassenger>, "carId" | "userId">[];
};

export type TravelDefaultsRow = Pick<Scalars<Models.Tour>, "petrolPrice" | "dieselPrice"> & {
  cars: CarLinkRow[];
};

function toCars(links: CarLinkRow[]) {
  return links.map((link) => toCar(link.car)).toSorted(byName);
}

export function toTravelDefaults(row: TravelDefaultsRow): TravelDefaults {
  return travelDefaultsSchema.parse({
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    cars: toCars(row.cars),
  });
}

export function toGigTravel(row: TravelRow, tour: TravelDefaults | null): GigTravel {
  const own = gigTravelSchema.parse({
    distanceKm: row.distanceKm,
    durationMin: row.durationMin,
    returnKm: row.returnKm,
    returnMin: row.returnMin,
    routeError: row.routeError,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    tolls: row.tolls,
    cars: toCars(row.cars),
    ownTravel: row.ownTravel,
    passengers: (row.passengers ?? []).map(({ carId, userId }) => ({ carId, userId })),
  });
  const travel = inheritTravel(own, tour);
  return { ...travel, passengers: currentPassengers(travel.cars, travel.passengers) };
}
