import { z } from "zod";

import { checkbox, integer, number, oneOf, required } from "#lib/forms.js";
import { fuelTypes } from "#lib/labels.js";

export const carInputSchema = z.object({
  name: required("Bitte einen Namen angeben", 100),
  consumption: number.pipe(
    z.number({ error: "Bitte den Verbrauch angeben" }).max(50, "Unrealistischer Verbrauch"),
  ),
  fuel: oneOf(fuelTypes),
  seats: integer,
  standard: checkbox,
});

export type CarInput = z.output<typeof carInputSchema>;
