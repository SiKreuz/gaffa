import { z } from "zod";

import { gigStatuses } from "#lib/enums.js";
import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import { tourSchema } from "#lib/tour/tour.types.js";

import { ledgerEntrySchema } from "./finance.types";

const payoutCountSchema = z.object({
  paid: z.number().int(),
  total: z.number().int(),
});

export type PayoutCount = z.output<typeof payoutCountSchema>;

export const yearTourSchema = tourSchema.extend({
  settled: z.boolean(),
  payout: payoutCountSchema,
  lastDay: z.string().nullable(),
  travelBooked: z.boolean(),
});

export type YearTour = z.output<typeof yearTourSchema>;

export const yearGigSchema = gigChoiceSchema.extend({
  status: z.enum(gigStatuses),
  lastDay: z.string(),
  settled: z.boolean(),
  payout: payoutCountSchema,
  tour: yearTourSchema.nullable(),
  expected: z.object({
    income: z.number().nullable(),
    travel: z.number().nullable(),
    support: z.number().nullable(),
    rent: z.number().nullable(),
  }),
  entries: z.array(ledgerEntrySchema),
});

export type YearGig = z.output<typeof yearGigSchema>;

export const tourEntrySchema = ledgerEntrySchema.extend({ tour: yearTourSchema });

export type TourEntry = z.output<typeof tourEntrySchema>;

export const yearBooksSchema = z.object({
  year: z.number().int(),
  gigs: z.array(yearGigSchema),
  tourEntries: z.array(tourEntrySchema),
  bandEntries: z.array(ledgerEntrySchema),
});

export type YearBooks = z.output<typeof yearBooksSchema>;
