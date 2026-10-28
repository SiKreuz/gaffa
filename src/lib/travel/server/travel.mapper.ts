import type { Models, Scalars } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import { gigTravelSchema } from "../travel.types";
import type { GigTravel } from "../travel.types";
import { toCar } from "./car.mapper";

type TravelRow = Pick<
  Scalars<Models.Gig>,
  | "distanceKm"
  | "durationMin"
  | "returnKm"
  | "returnMin"
  | "people"
  | "petrolPrice"
  | "dieselPrice"
  | "tolls"
> & { cars: { car: Scalars<Models.Car> }[] };

export function toGigTravel(row: TravelRow): GigTravel {
  return gigTravelSchema.parse({
    distanceKm: row.distanceKm,
    durationMin: row.durationMin,
    returnKm: row.returnKm,
    returnMin: row.returnMin,
    people: row.people,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    tolls: row.tolls,
    cars: row.cars.map((link) => toCar(link.car)).toSorted(byName),
  });
}
