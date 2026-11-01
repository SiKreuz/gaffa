import type { Models, Scalars } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";
import { toCar } from "#lib/travel/server/car.mapper.js";
import { toVenueSummary } from "#lib/venue/server/venue.mapper.js";

import { legOf, orderStops } from "../tour";
import { tourDetailSchema, tourLegSchema, tourSummarySchema } from "../tour.types";
import type { TourDetail, TourLeg, TourSummary } from "../tour.types";

type TourRow = Pick<Scalars<Models.Tour>, "id" | "name">;
type TravelDefaultsRow = Pick<Scalars<Models.Tour>, "people" | "petrolPrice" | "dieselPrice"> & {
  cars: { car: Scalars<Models.Car> }[];
};
type StopRow = Scalars<Models.Gig> & {
  venue: Scalars<Models.Venue> | null;
  cars: { car: Scalars<Models.Car> }[];
};
type LegStopRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date"> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
};

export function toTourSummary(row: TourRow, dates: string[]): TourSummary {
  const sorted = dates.toSorted();
  return tourSummarySchema.parse({
    id: row.id,
    name: row.name,
    gigCount: dates.length,
    start: sorted.at(0) ?? null,
    end: sorted.at(-1) ?? null,
  });
}

function toTourStop(row: StopRow) {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    status: row.status,
    venue: row.venue ? toVenueSummary(row.venue) : null,
    distanceKm: row.distanceKm,
    returnKm: row.returnKm,
    tolls: row.tolls,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    cars: row.cars.map((link) => toCar(link.car)),
  };
}

function toTravelDefaults(row: TravelDefaultsRow) {
  return {
    people: row.people,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    cars: row.cars.map((link) => toCar(link.car)).toSorted(byName),
  };
}

export function toTourDetail(row: TourRow & TravelDefaultsRow, stops: StopRow[]): TourDetail {
  return tourDetailSchema.parse({
    id: row.id,
    name: row.name,
    travel: toTravelDefaults(row),
    stops: orderStops(stops).map((stop) => toTourStop(stop)),
  });
}

export function toTourLeg(row: TourRow & { gigs: LegStopRow[] }, gigId: string): TourLeg {
  const { from, returnsHome } = legOf(row.gigs, gigId);
  return tourLegSchema.parse({
    tour: { id: row.id, name: row.name },
    from: from === null ? null : { id: from.id, title: from.title, venue: from.venue },
    returnsHome,
  });
}
