import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { TravelInput } from "../travel.schema";

type Route = { distanceKm: number; durationMin: number };

const followTour = { people: null, petrolPrice: null, dieselPrice: null, ownTravel: 0 };

export function updateTravel(
  db: Db,
  gigId: string,
  { carIds, ownTravel, ...travel }: TravelInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("tourId").first();
    if (!gig) return false;
    const inherits = gig.tourId !== null && !ownTravel;
    await tx.orm.Gig.where({ id: gigId }).update(
      inherits ? { ...travel, ...followTour } : { ...travel, ownTravel: ownTravel ? 1 : 0 },
    );
    await tx.orm.GigCar.where({ gigId }).deleteAll();
    if (inherits) return true;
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
