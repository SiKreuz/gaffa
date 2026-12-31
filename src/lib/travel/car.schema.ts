import { z } from "zod";

import { fuelTypes } from "#lib/enums.js";
import { decimal, integer, oneOf, required, validationMessage } from "#lib/forms.js";

export const carInputSchema = z
  .object({
    name: required("nameRequired", 100),
    consumption: decimal.pipe(
      z
        .number({ error: validationMessage("consumptionRequired") })
        .max(50, validationMessage("unrealisticConsumption")),
    ),
    fuel: oneOf(fuelTypes),
    seats: integer,
    ratePerKm: decimal.pipe(
      z.number().max(5, validationMessage("unrealisticRatePerKm")).nullable(),
    ),
    electricityPrice: decimal.pipe(
      z.number().max(2, validationMessage("unrealisticElectricityPrice")).nullable(),
    ),
  })
  .transform((car) => (car.fuel === "electric" ? car : { ...car, electricityPrice: null }));

export type CarInput = z.output<typeof carInputSchema>;
