import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import type { CarInput } from "../car.schema";
import type { Car } from "../car.types";
import { toCar, toCarRow } from "./car.mapper";

export function createCar(db: Db, input: CarInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Car.create({ id, ...toCarRow(input) });
    return id;
  });
}

export function updateCar(db: Db, id: string, input: CarInput): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Car.where({ id }).update(toCarRow(input))) !== null,
  );
}

export async function deleteCar(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Car.where({ id }).delete());
}

export async function listCars(db: Reader): Promise<Car[]> {
  const rows = await db.orm.Car.all();
  return rows.map((row) => toCar(row)).toSorted(byName);
}
