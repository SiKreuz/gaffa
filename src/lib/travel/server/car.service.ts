import { carIdSchema } from "#lib/ids.js";
import type { CarId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { CarInput } from "../car.schema";
import type { Car, CarDetail } from "../car.types";
import { toCar, toCarDetail } from "./car.mapper";

export function createCar(db: Db, input: CarInput): Promise<CarId> {
  return transaction(db, async (tx) => {
    const id = newId(carIdSchema);
    await tx.orm.Car.create({ id, ...input });
    return id;
  });
}

export function updateCar(db: Db, id: CarId, input: CarInput): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Car.where({ id }).updateFirst(input)) !== null,
  );
}

export async function deleteCar(db: Db, id: CarId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Car.where({ id }).deleteFirst());
}

export async function getCar(db: Reader, id: CarId): Promise<CarDetail | undefined> {
  const car = await db.orm.Car.where({ id })
    .include("gigs", (link) => link.include("gig", (gig) => gig.include("venue")))
    .include("tours", (link) => link.include("tour"))
    .first();
  if (!car) {
    return;
  }
  const { gigs, tours, ...row } = car;
  return toCarDetail(row, {
    gigs: gigs.flatMap(({ gig }) => (gig && gig.status !== "requested" ? [gig] : [])),
    tours: tours.map(({ tour }) => tour),
  });
}

export async function listCars(db: Reader): Promise<Car[]> {
  const rows = await db.orm.Car.all();
  return rows.map((row) => toCar(row)).toSorted(byName);
}
