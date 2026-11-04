import { z } from "zod";

import { accommodationTypes } from "#lib/enums.js";
import { checkbox, integer, link, number, oneOf, text, time } from "#lib/forms.js";

export const hospitalityInputSchema = z.object({
  catering: checkbox,
  drinks: text(500),
  buyout: number,
  hospitalityNotes: text(5000),
});

export type HospitalityInput = z.output<typeof hospitalityInputSchema>;

export const accommodationInputSchema = z.object({
  accommodationType: z
    .string()
    .default("")
    .transform((value) => (value === "" ? null : value))
    .pipe(oneOf(accommodationTypes).nullable()),
  accommodationName: text(200),
  accommodationAddress: text(500),
  accommodationLink: link,
  beds: integer,
  checkIn: time,
  breakfast: checkbox,
  accommodationPaid: checkbox,
  accommodationNotes: text(5000),
});

export type AccommodationInput = z.output<typeof accommodationInputSchema>;
