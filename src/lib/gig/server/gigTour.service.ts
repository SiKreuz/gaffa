import { or } from "@prisma/orm-sqlite/orm-client";

import { gigIdSchema, tourIdSchema, venueIdSchema } from "#lib/ids.js";
import type { GigId, TourId, VenueId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Models, Scalars, Tx } from "#lib/server/db.js";
import { readTourTravel, setTourTravel } from "#lib/tour/server/tour.service.js";
import { routesTouching, staleRoutes } from "#lib/tour/tour.js";
import { clearRoutes, readGigTravel, setGigTravel } from "#lib/travel/server/travel.service.js";
import { hasTravel, noTravel, routedStatuses, sameTravel } from "#lib/travel/travel.js";

type TourMembership = { tourId: TourId | null; ownTravel: boolean };

async function leaveTour(tx: Tx, gigId: GigId, { tourId, ownTravel }: TourMembership) {
  if (tourId === null || ownTravel) {
    return;
  }
  const travel = await readTourTravel(tx, tourId);
  if (travel) {
    await setGigTravel(tx, gigId, travel, false);
  }
}

async function joinTour(tx: Tx, gigId: GigId, tourId: TourId) {
  const own = await readGigTravel(tx, gigId);
  const tour = await readTourTravel(tx, tourId);
  if (!own || !tour) {
    return;
  }
  if (!hasTravel(tour) && hasTravel(own)) {
    await setTourTravel(tx, tourId, own);
  }
  const follows = !hasTravel(own) || !hasTravel(tour) || sameTravel(own, tour);
  await setGigTravel(tx, gigId, follows ? noTravel : own, !follows);
}

export async function changeTour(
  tx: Tx,
  gigId: GigId,
  before: TourMembership,
  tourId: TourId | null,
) {
  await leaveTour(tx, gigId, before);
  const keepsOverride = before.tourId !== null && before.ownTravel;
  if (tourId !== null && !keepsOverride) {
    await joinTour(tx, gigId, tourId);
  }
}

type StopRow = Pick<Scalars<Models.Gig>, "id" | "date" | "status" | "venueId" | "tourId">;

function toPlacedStop(row: StopRow) {
  return {
    ...row,
    id: gigIdSchema.parse(row.id),
    venueId: venueIdSchema.nullable().parse(row.venueId),
    tourId: tourIdSchema.nullable().parse(row.tourId),
    date: dayText(row.date),
  };
}

async function placedStops(tx: Tx, gigIds: readonly GigId[], tourIds: readonly (TourId | null)[]) {
  const tours = tourIds.filter((id) => id !== null);
  const rows = await tx.orm.Gig.where((gig) => or(gig.id.in([...gigIds]), gig.tourId.in(tours)))
    .select("id", "date", "status", "venueId", "tourId")
    .all();
  return rows.map((row) => toPlacedStop(row));
}

export async function keepingRoutesCurrent<T>(
  tx: Tx,
  gig: { id: GigId; tourIds: readonly (TourId | null)[] },
  change: () => Promise<T>,
): Promise<T> {
  const before = await placedStops(tx, [gig.id], gig.tourIds);
  const result = await change();
  const after = await placedStops(tx, [gig.id], gig.tourIds);
  await clearRoutes(tx, staleRoutes(before, after));
  return result;
}

export async function keepingTourRoutesCurrent(
  tx: Tx,
  tourId: TourId,
  change: () => Promise<unknown>,
): Promise<void> {
  const before = await placedStops(tx, [], [tourId]);
  await change();
  const stops = before.map((stop) => stop.id);
  await clearRoutes(tx, staleRoutes(before, await placedStops(tx, stops, [])));
}

export function clearRoutesAround(
  db: Db,
  place: VenueId | null,
  today: Temporal.PlainDate,
): Promise<void> {
  return transaction(db, async (tx) => {
    const rows = await tx.orm.Gig.where((gig) => gig.date.gte(today))
      .where((gig) => gig.status.in([...routedStatuses]))
      .select("id", "date", "status", "venueId", "tourId")
      .all();
    await clearRoutes(
      tx,
      routesTouching(
        rows.map((row) => toPlacedStop(row)),
        place,
      ),
    );
  });
}
