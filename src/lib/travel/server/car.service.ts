import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { CarInput } from "../car.schema";
import type { Car, CarDetail } from "../car.types";
import { toCar, toCarDetail } from "./car.mapper";

export function createCar(db: Db, input: CarInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Car.create({ id, ...input });
    return id;
  });
}

export function updateCar(db: Db, id: string, input: CarInput): Promise<boolean> {
  return transaction(db, async (tx) => (await tx.orm.Car.where({ id }).update(input)) !== null);
}

export async function deleteCar(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Car.where({ id }).delete());
}

export async function getCar(db: Reader, id: string): Promise<CarDetail | undefined> {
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
