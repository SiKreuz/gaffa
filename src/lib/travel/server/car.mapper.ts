import type { Models, Scalars } from "#lib/server/db.js";

import { carSchema } from "../car.types";
import type { Car } from "../car.types";

export function toCar(row: Scalars<Models.Car>): Car {
  return carSchema.parse({
    id: row.id,
    name: row.name,
    consumption: row.consumption,
    fuel: row.fuel,
    seats: row.seats,
  });
}
