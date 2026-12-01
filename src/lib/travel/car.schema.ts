import { z } from "zod";

import { fuelTypes } from "#lib/enums.js";
import { integer, number, oneOf, required, validationMessage } from "#lib/forms.js";

export const carInputSchema = z
  .object({
    name: required("nameRequired", 100),
    consumption: number.pipe(
      z
        .number({ error: validationMessage("consumptionRequired") })
        .max(50, validationMessage("unrealisticConsumption")),
    ),
    fuel: oneOf(fuelTypes),
    seats: integer,
    ratePerKm: number.pipe(z.number().max(5, validationMessage("unrealisticRatePerKm")).nullable()),
    electricityPrice: number.pipe(
      z.number().max(2, validationMessage("unrealisticElectricityPrice")).nullable(),
    ),
  })
  .transform((car) => (car.fuel === "electric" ? car : { ...car, electricityPrice: null }));

export type CarInput = z.output<typeof carInputSchema>;
