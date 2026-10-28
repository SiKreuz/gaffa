import { z } from "zod";

import { fuelTypes, keys } from "#lib/labels.js";

export const carSchema = z.object({
  id: z.string(),
  name: z.string(),
  consumption: z.number(),
  fuel: z.enum(keys(fuelTypes)),
  seats: z.number().nullable(),
  standard: z.boolean(),
});

export type Car = z.output<typeof carSchema>;
