import { isSettled } from "#lib/gig/status.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { toGigTravel, toTravelDefaults } from "#lib/travel/server/travel.mapper.js";
import type { TravelDefaultsRow } from "#lib/travel/server/travel.mapper.js";
import type { TravelDefaults } from "#lib/travel/travel.types.js";
import { toVenueSummary } from "#lib/venue/server/venue.mapper.js";

import { legOf, orderStops } from "../tour";
import { tourDetailSchema, tourLegSchema, tourSummarySchema } from "../tour.types";
import type { TourDetail, TourLeg, TourSummary } from "../tour.types";

type TourRow = Pick<Scalars<Models.Tour>, "id" | "name">;
type Stamp = Pick<Scalars<Models.Tour>, "settledAt">;
type StopRow = Scalars<Models.Gig> & {
  venue: Scalars<Models.Venue> | null;
  cars: { car: Scalars<Models.Car> }[];
};
type DatedStop = Omit<StopRow, "id" | "date"> & { id: GigId; date: string };

type LegStopRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date" | "status"> & {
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

function toTourStop(row: DatedStop, defaults: TravelDefaults, tour: Stamp) {
  const travel = toGigTravel(row, defaults);
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    status: row.status,
    settled: isSettled(row, tour),
    venue: row.venue ? toVenueSummary(row.venue) : null,
    distanceKm: travel.distanceKm,
    returnKm: travel.returnKm,
    routeError: travel.routeError,
    tolls: travel.tolls,
    petrolPrice: travel.petrolPrice,
    dieselPrice: travel.dieselPrice,
    cars: travel.cars,
    ownTravel: travel.ownTravel,
  };
}

export function toTourDetail(
  row: TourRow & Stamp & TravelDefaultsRow,
  stops: StopRow[],
): TourDetail {
  const travel = toTravelDefaults(row);
  return tourDetailSchema.parse({
    id: row.id,
    name: row.name,
    travel,
    stops: orderStops(
      stops.map((stop) => ({ ...stop, id: gigIdSchema.parse(stop.id), date: dayText(stop.date) })),
    ).map((stop) => toTourStop(stop, travel, row)),
  });
}

export function toTourLeg(
  row: TourRow & { gigs: LegStopRow[] },
  gigId: GigId,
  travel: TravelDefaults,
): TourLeg {
  const gigs = row.gigs.map((gig) => ({
    ...gig,
    id: gigIdSchema.parse(gig.id),
    date: dayText(gig.date),
  }));
  const { from, returnsHome } = legOf(gigs, gigId);
  return tourLegSchema.parse({
    tour: { id: row.id, name: row.name },
    from: from === null ? null : { id: from.id, title: from.title, venue: from.venue },
    returnsHome,
    travel,
  });
}
