import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { TravelInput } from "../travel.schema";

type Route = { distanceKm: number; durationMin: number };

export function updateTravel(
  db: Db,
  gigId: string,
  { carIds, ...travel }: TravelInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).update(travel);
    if (gig === null) return false;
    await tx.orm.GigCar.where({ gigId }).deleteAll();
    await tx.orm.GigCar.createAndCount([...new Set(carIds)].map((carId) => ({ gigId, carId })));
    return true;
  });
}

export async function saveRoute(db: Db, gigId: string, route: Route) {
  await transaction(db, (tx) => tx.orm.Gig.where({ id: gigId }).update(route));
}

export async function saveReturnRoute(db: Db, gigId: string, route: Route) {
  await transaction(db, (tx) =>
    tx.orm.Gig.where({ id: gigId }).update({
      returnKm: route.distanceKm,
      returnMin: route.durationMin,
    }),
  );
}
