import { or } from "@prisma/orm-sqlite/orm-client";

import type { Tx } from "#lib/server/db.js";
import { readTourTravel, setTourTravel } from "#lib/tour/server/tour.service.js";
import { staleRoutes } from "#lib/tour/tour.js";
import { clearRoutes, readGigTravel, setGigTravel } from "#lib/travel/server/travel.service.js";
import { hasTravel, noTravel, sameTravel } from "#lib/travel/travel.js";

type TourMembership = { tourId: string | null; ownTravel: number };

async function leaveTour(tx: Tx, gigId: string, { tourId, ownTravel }: TourMembership) {
  if (tourId === null || ownTravel === 1) {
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
  const keepsOverride = before.tourId !== null && before.ownTravel === 1;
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
