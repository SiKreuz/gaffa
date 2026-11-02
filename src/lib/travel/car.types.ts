import { z } from "zod";

import { fuelTypes } from "#lib/enums.js";

export const carSchema = z.object({
  id: z.string(),
  name: z.string(),
  consumption: z.number(),
  fuel: z.enum(fuelTypes),
  seats: z.number().nullable(),
});

export type Car = z.output<typeof carSchema>;
