import { z } from "zod";

import { lodgingTypes } from "#lib/enums.js";
import { lodgingIdSchema, userIdSchema } from "#lib/ids.js";

export const gigHospitalitySchema = z.object({
  catering: z.boolean(),
  drinks: z.string(),
  buyout: z.number().nullable(),
  hospitalityNotes: z.string(),
});

export type GigHospitality = z.output<typeof gigHospitalitySchema>;

export const lodgingSchema = z.object({
  id: lodgingIdSchema,
  type: z.enum(lodgingTypes).nullable(),
  name: z.string(),
  address: z.string(),
  contact: z.string(),
  link: z.string(),
  beds: z.number().nullable(),
  checkIn: z.string(),
  breakfast: z.boolean(),
  paid: z.boolean(),
  notes: z.string(),
  guestIds: z.array(userIdSchema),
  lat: z.number().nullable(),
  lon: z.number().nullable(),
});

export type Lodging = z.output<typeof lodgingSchema>;

export const gigAccommodationSchema = z.object({
  notNeeded: z.boolean(),
  spots: z.array(lodgingSchema),
});

export type GigAccommodation = z.output<typeof gigAccommodationSchema>;
