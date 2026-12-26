import { carIdSchema, gigIdSchema, tourIdSchema } from "#lib/ids.js";
import type { TourId, UserId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byName, compareText } from "#lib/sort.js";
import type { TravelValues } from "#lib/travel/travel.js";

import { orderStops } from "../tour";
import type { TourInput, TourTravelInput } from "../tour.schema";
import { tourSchema } from "../tour.types";
import type { Tour, TourDetail, TourSummary } from "../tour.types";
import { toTourDetail, toTourSummary } from "./tour.mapper";

export function createTour(db: Db, input: TourInput): Promise<TourId> {
  return transaction(db, async (tx) => {
    const id = newId(tourIdSchema);
    await tx.orm.Tour.create({ id, ...input });
    return id;
  });
}

export async function hasTour(tx: Tx, id: TourId): Promise<boolean> {
  return (await tx.orm.Tour.where({ id }).select("id").first()) !== null;
}

export function updateTour(db: Db, id: TourId, input: TourInput): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Tour.where({ id }).updateFirst(input)) !== null,
  );
}

export async function readTourTravel(tx: Tx, tourId: TourId): Promise<TravelValues | undefined> {
  const tour = await tx.orm.Tour.where({ id: tourId })
    .select("petrolPrice", "dieselPrice")
    .include("cars", (link) => link.select("carId"))
    .first();
  if (!tour) {
    return;
  }
  const { cars, ...values } = tour;
  return { ...values, carIds: cars.map((link) => carIdSchema.parse(link.carId)) };
}

export async function setTourTravel(
  tx: Tx,
  tourId: TourId,
  { carIds, ...travel }: TourTravelInput,
): Promise<boolean> {
  if ((await tx.orm.Tour.where({ id: tourId }).updateFirst(travel)) === null) {
    return false;
  }
  await tx.orm.TourCar.where({ tourId }).deleteAll();
  await tx.orm.TourCar.createAndCount([...new Set(carIds)].map((carId) => ({ tourId, carId })));
  return true;
}

export function updateTourTravel(db: Db, tourId: TourId, input: TourTravelInput): Promise<boolean> {
  return transaction(db, (tx) => setTourTravel(tx, tourId, input));
}

export async function tourChoices(db: Reader, ids: readonly TourId[]): Promise<Tour[]> {
  if (ids.length === 0) {
    return [];
  }
  const rows = await db.orm.Tour.select("id", "name")
    .where((tour) => tour.id.in([...new Set(ids)]))
    .all();
  return rows.map((row) => tourSchema.parse(row)).toSorted(byName);
}

async function mixedTourIds(db: Reader, soundEngineerId: UserId): Promise<TourId[]> {
  const gigs = await db.orm.Gig.where({ soundEngineerId })
    .where((gig) => gig.status.neq("requested"))
    .select("tourId")
    .all();
  return gigs.flatMap((gig) => (gig.tourId === null ? [] : [tourIdSchema.parse(gig.tourId)]));
}

export async function listTourChoices(db: Reader, soundEngineerId?: UserId): Promise<Tour[]> {
  if (soundEngineerId !== undefined) {
    return tourChoices(db, await mixedTourIds(db, soundEngineerId));
  }
  const rows = await db.orm.Tour.select("id", "name").all();
  return rows.map((row) => tourSchema.parse(row)).toSorted(byName);
}

function byStart(a: TourSummary, b: TourSummary): number {
  if (a.start === b.start) {
    return compareText(a.name, b.name);
  }
  if (a.start === null) {
    return 1;
  }
  if (b.start === null) {
    return -1;
  }
  return a.start.localeCompare(b.start);
}

export async function listTours(db: Reader): Promise<TourSummary[]> {
  const tours = await db.orm.Tour.select("id", "name")
    .include("gigs", (gig) => gig.select("id", "date", "status"))
    .all();
  return tours
    .map(({ gigs, ...tour }) =>
      toTourSummary(
        tour,
        orderStops(
          gigs.map((gig) => ({ ...gig, id: gigIdSchema.parse(gig.id), date: dayText(gig.date) })),
        ).map((gig) => gig.date),
      ),
    )
    .toSorted(byStart);
}

export async function getTour(db: Reader, id: TourId): Promise<TourDetail | undefined> {
  const tour = await db.orm.Tour.where({ id })
    .include("cars", (link) => link.include("car"))
    .include("gigs", (gig) => gig.include("venue").include("cars", (link) => link.include("car")))
    .first();
  if (!tour) {
    return;
  }
  const { gigs, ...row } = tour;
  return toTourDetail(row, gigs);
}
