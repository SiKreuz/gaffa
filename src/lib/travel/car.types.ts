import { z } from "zod";

import { fuelTypes, gigStatuses } from "#lib/enums.js";
import { carIdSchema, gigIdSchema, tourIdSchema } from "#lib/ids.js";

export const carSchema = z.object({
  id: carIdSchema,
  name: z.string(),
  consumption: z.number(),
  fuel: z.enum(fuelTypes),
  seats: z.number().nullable(),
  ratePerKm: z.number().nullable(),
  electricityPrice: z.number().nullable(),
});

export type Car = z.output<typeof carSchema>;

export const crewCarSchema = carSchema.pick({ id: true, name: true, seats: true });

export type CrewCar = z.output<typeof crewCarSchema>;

export const carGigSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
});

export type CarGig = z.output<typeof carGigSchema>;

export const carDetailSchema = carSchema.extend({
  gigs: z.array(carGigSchema),
  tours: z.array(z.object({ id: tourIdSchema, name: z.string() })),
});

export type CarDetail = z.output<typeof carDetailSchema>;
