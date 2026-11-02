import { z } from "zod";

import { integer, number, oneOf, required, validationMessage } from "#lib/forms.js";
import { fuelTypes } from "#lib/labels.js";

export const carInputSchema = z.object({
  name: required("nameRequired", 100),
  consumption: number.pipe(
    z
      .number({ error: validationMessage("consumptionRequired") })
      .max(50, validationMessage("unrealisticConsumption")),
  ),
  fuel: oneOf(fuelTypes),
  seats: integer,
});

export type CarInput = z.output<typeof carInputSchema>;
