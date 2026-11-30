import { z } from "zod";

import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import { tourSchema } from "#lib/tour/tour.types.js";

import { ledgerEntrySchema } from "./finance.types";

export const yearGigSchema = gigChoiceSchema.extend({
  tour: tourSchema.nullable(),
  expected: z.object({
    income: z.number().nullable(),
    travel: z.number().nullable(),
    support: z.number().nullable(),
    rent: z.number().nullable(),
  }),
  entries: z.array(ledgerEntrySchema),
});

export type YearGig = z.output<typeof yearGigSchema>;

export const tourEntrySchema = ledgerEntrySchema.extend({ tour: tourSchema });

export type TourEntry = z.output<typeof tourEntrySchema>;

export const yearBooksSchema = z.object({
  year: z.number().int(),
  gigs: z.array(yearGigSchema),
  tourEntries: z.array(tourEntrySchema),
  bandEntries: z.array(ledgerEntrySchema),
});

export type YearBooks = z.output<typeof yearBooksSchema>;
