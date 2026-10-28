import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import type { TravelInput } from "../travel.schema";

type Route = { distanceKm: number; durationMin: number };

export async function addStandardCars(tx: Tx, gigId: string) {
  const cars = await tx.orm.Car.where({ standard: 1 }).select("id").all();
  await tx.orm.GigCar.createAndCount(cars.map((car) => ({ gigId, carId: car.id })));
}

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
