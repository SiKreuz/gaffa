import type { RouteProblem } from "#lib/enums.js";
import { carIdSchema } from "#lib/ids.js";
import type { GigId, VenueId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { noTravel } from "../travel";
import type { TravelValues } from "../travel";
import type { TravelInput } from "../travel.schema";

type Route = { distanceKm: number; durationMin: number };

export async function readGigTravel(tx: Tx, gigId: GigId): Promise<TravelValues | undefined> {
  const gig = await tx.orm.Gig.where({ id: gigId })
    .select("petrolPrice", "dieselPrice")
    .include("cars", (link) => link.select("carId"))
    .first();
  if (!gig) {
    return;
  }
  const { cars, ...values } = gig;
  return { ...values, carIds: cars.map((link) => carIdSchema.parse(link.carId)) };
}

export async function setGigTravel(
  tx: Tx,
  gigId: GigId,
  { carIds, ...values }: TravelValues,
  ownTravel: boolean,
): Promise<void> {
  await tx.orm.Gig.where({ id: gigId }).updateFirst({ ...values, ownTravel });
  await tx.orm.GigCar.where({ gigId }).deleteAll();
  await tx.orm.GigCar.createAndCount([...new Set(carIds)].map((carId) => ({ gigId, carId })));
}

export function updateTravel(
  db: Db,
  gigId: GigId,
  { carIds, ownTravel, petrolPrice, dieselPrice, ...leg }: TravelInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).updateFirst({ ...leg, routeError: null });
    if (gig === null) {
      return false;
    }
    const inherits = gig.tourId !== null && !ownTravel;
    const own = { petrolPrice, dieselPrice, carIds };
    await setGigTravel(tx, gigId, inherits ? noTravel : own, ownTravel);
    return true;
  });
}

export type RoutedGig = { id: GigId; venueId: VenueId };

export async function saveRoute(db: Db, gig: RoutedGig, route: Route) {
  await transaction(db, (tx) => tx.orm.Gig.where(gig).updateFirst({ ...route, routeError: null }));
}

export async function saveRouteError(db: Db, gig: RoutedGig, routeError: RouteProblem) {
  await transaction(db, (tx) => tx.orm.Gig.where(gig).updateFirst({ routeError }));
}

export async function saveReturnRoute(db: Db, gig: RoutedGig, route: Route) {
  await transaction(db, (tx) =>
    tx.orm.Gig.where(gig).updateFirst({
      returnKm: route.distanceKm,
      returnMin: route.durationMin,
    }),
  );
}

export async function clearRoutes(
  tx: Tx,
  { legs, returns }: { legs: GigId[]; returns: GigId[] },
): Promise<void> {
  if (legs.length > 0) {
    await tx.orm.Gig.where((gig) => gig.id.in(legs)).updateAll({
      distanceKm: null,
      durationMin: null,
      routeError: null,
    });
  }
  if (returns.length > 0) {
    await tx.orm.Gig.where((gig) => gig.id.in(returns)).updateAll({
      returnKm: null,
      returnMin: null,
      routeError: null,
    });
  }
}
