import { or } from "@prisma/orm-sqlite/orm-client";

import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { readTourTravel, setTourTravel } from "#lib/tour/server/tour.service.js";
import { routesTouching, staleRoutes } from "#lib/tour/tour.js";
import { clearRoutes, readGigTravel, setGigTravel } from "#lib/travel/server/travel.service.js";
import { hasTravel, noTravel, routedStatuses, sameTravel } from "#lib/travel/travel.js";

type TourMembership = { tourId: string | null; ownTravel: boolean };

async function leaveTour(tx: Tx, gigId: string, { tourId, ownTravel }: TourMembership) {
  if (tourId === null || ownTravel) {
    return;
  }
  const travel = await readTourTravel(tx, tourId);
  if (travel) {
    await setGigTravel(tx, gigId, travel, false);
  }
}

async function joinTour(tx: Tx, gigId: string, tourId: string) {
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
  gigId: string,
  before: TourMembership,
  tourId: string | null,
) {
  await leaveTour(tx, gigId, before);
  const keepsOverride = before.tourId !== null && before.ownTravel;
  if (tourId !== null && !keepsOverride) {
    await joinTour(tx, gigId, tourId);
  }
}

function placedStops(tx: Tx, gigId: string, tourIds: readonly (string | null)[]) {
  const tours = tourIds.filter((id) => id !== null);
  return tx.orm.Gig.where((gig) => or(gig.id.eq(gigId), gig.tourId.in(tours)))
    .select("id", "date", "status", "venueId", "tourId")
    .all();
}

export async function keepingRoutesCurrent<T>(
  tx: Tx,
  gig: { id: string; tourIds: readonly (string | null)[] },
  change: () => Promise<T>,
): Promise<T> {
  const before = await placedStops(tx, gig.id, gig.tourIds);
  const result = await change();
  const after = await placedStops(tx, gig.id, gig.tourIds);
  await clearRoutes(tx, staleRoutes(before, after));
  return result;
}

export function clearRoutesAround(db: Db, place: string | null, today: string): Promise<void> {
  return transaction(db, async (tx) => {
    const upcoming = await tx.orm.Gig.where((gig) => gig.date.gte(today))
      .where((gig) => gig.status.in([...routedStatuses]))
      .select("id", "date", "status", "venueId", "tourId")
      .all();
    await clearRoutes(tx, routesTouching(upcoming, place));
  });
}
