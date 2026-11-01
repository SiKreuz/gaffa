import { z } from "zod";

import { accommodationTypes, keys } from "#lib/labels.js";

export const gigHospitalitySchema = z.object({
  catering: z.boolean(),
  drinks: z.string(),
  buyout: z.number().nullable(),
  hospitalityNotes: z.string(),
});

export type GigHospitality = z.output<typeof gigHospitalitySchema>;

export const gigAccommodationSchema = z.object({
  accommodationType: z.enum(keys(accommodationTypes)).nullable(),
  accommodationName: z.string(),
  accommodationAddress: z.string(),
  accommodationLink: z.string(),
  beds: z.number().nullable(),
  checkIn: z.string(),
  breakfast: z.boolean(),
  accommodationPaid: z.boolean(),
  accommodationNotes: z.string(),
});

export type GigAccommodation = z.output<typeof gigAccommodationSchema>;
