import { z } from "zod";

import { fuelTypes, gigStatuses } from "#lib/enums.js";

export const carSchema = z.object({
  id: z.string(),
  name: z.string(),
  consumption: z.number(),
  fuel: z.enum(fuelTypes),
  seats: z.number().nullable(),
});

export type Car = z.output<typeof carSchema>;

export const carGigSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
});

export type CarGig = z.output<typeof carGigSchema>;

export const carDetailSchema = carSchema.extend({
  gigs: z.array(carGigSchema),
  tours: z.array(z.object({ id: z.string(), name: z.string() })),
});

export type CarDetail = z.output<typeof carDetailSchema>;
