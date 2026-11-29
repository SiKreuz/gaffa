import { z } from "zod";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import { ledgerEntryIdSchema, userIdSchema } from "#lib/ids.js";
import { tourSchema } from "#lib/tour/tour.types.js";

export const ledgerEntrySchema = z.object({
  id: ledgerEntryIdSchema,
  direction: z.enum(ledgerDirections),
  category: z.enum(ledgerCategories),
  amount: z.number(),
  date: z.string(),
  note: z.string(),
  heldBy: z.object({ id: userIdSchema, name: z.string() }).nullable(),
  createdById: userIdSchema.nullable(),
  settledAt: z.date().nullable(),
  receipt: z.object({ name: z.string(), mimeType: z.string(), size: z.number() }).nullable(),
});

export type LedgerEntry = z.output<typeof ledgerEntrySchema>;

const entryScopeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("gig"), gig: gigChoiceSchema }),
  z.object({ kind: z.literal("tour"), tour: tourSchema }),
  z.object({ kind: z.literal("band") }),
]);

export type EntryScope = z.output<typeof entryScopeSchema>;

export const scopedEntrySchema = ledgerEntrySchema.extend({ scope: entryScopeSchema });

export type ScopedEntry = z.output<typeof scopedEntrySchema>;

const bookedSchema = ledgerEntrySchema.pick({ direction: true, category: true, amount: true });

export const tourGigBooksSchema = gigChoiceSchema.extend({
  confirmed: z.boolean(),
  expected: z.object({
    income: z.number().nullable(),
    travel: z.number().nullable(),
    support: z.number().nullable(),
  }),
  booked: z.array(bookedSchema),
});

export type TourGigBooks = z.output<typeof tourGigBooksSchema>;

export const tourBooksSchema = z.object({
  gigs: z.array(tourGigBooksSchema),
  entries: z.array(ledgerEntrySchema),
});

export type TourBooks = z.output<typeof tourBooksSchema>;
