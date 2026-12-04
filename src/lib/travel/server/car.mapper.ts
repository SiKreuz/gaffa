import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import { carDetailSchema, carGigSchema, carSchema } from "../car.types";
import type { Car, CarDetail, CarGig } from "../car.types";

type CarGigRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date" | "status"> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
};
type CarTourRow = Pick<Scalars<Models.Tour>, "id" | "name">;

export function toCar(row: Scalars<Models.Car>): Car {
  return carSchema.parse({
    id: row.id,
    name: row.name,
    consumption: row.consumption,
    fuel: row.fuel,
    seats: row.seats,
    ratePerKm: row.ratePerKm,
    electricityPrice: row.electricityPrice,
  });
}

function toCarGig(row: CarGigRow): CarGig {
  return carGigSchema.parse({
    id: row.id,
    title: row.title,
    date: dayText(row.date),
    status: row.status,
    venue: row.venue && { name: row.venue.name, city: row.venue.city },
  });
}

const latestFirst = (a: CarGigRow, b: CarGigRow) => Temporal.PlainDate.compare(b.date, a.date);

export function toCarDetail(
  row: Scalars<Models.Car>,
  relations: { gigs: CarGigRow[]; tours: CarTourRow[] },
): CarDetail {
  return carDetailSchema.parse({
    ...toCar(row),
    gigs: relations.gigs.toSorted(latestFirst).map((gig) => toCarGig(gig)),
    tours: relations.tours.map((tour) => ({ id: tour.id, name: tour.name })).toSorted(byName),
  });
}
