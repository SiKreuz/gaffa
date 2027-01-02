import { z } from "zod";

import { taskLevels } from "#lib/checklist/checklist.types.js";
import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import {
  gigIdSchema,
  ledgerEntryIdSchema,
  shareIdSchema,
  tourIdSchema,
  userIdSchema,
} from "#lib/ids.js";
import { tourSchema } from "#lib/tour/tour.types.js";

export const ledgerEntrySchema = z.object({
  id: ledgerEntryIdSchema,
  direction: z.enum(ledgerDirections),
  category: z.enum(ledgerCategories),
  amount: z.number(),
  date: z.string(),
  note: z.string(),
  heldBy: z.object({ id: userIdSchema, name: z.string() }).nullable(),
  payLater: z.boolean(),
  createdById: userIdSchema.nullable(),
  settledAt: z.date().nullable(),
  filedAt: z.date().nullable(),
  bookedAt: z.date().nullable(),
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

export const ownEntrySchema = scopedEntrySchema.extend({ booksLocked: z.boolean() });

export type OwnEntry = z.output<typeof ownEntrySchema>;

export const comparisonSchema = z.object({
  lines: z.array(
    z.object({
      key: z.enum(ledgerCategories).exclude(["buyout"]),
      expected: z.number().nullable(),
      actual: z.number(),
      difference: z.number(),
    }),
  ),
  result: z.object({
    expected: z.number().nullable(),
    actual: z.number(),
    difference: z.number().nullable(),
  }),
});

export type Comparison = z.output<typeof comparisonSchema>;

const bookedSchema = ledgerEntrySchema.pick({ direction: true, category: true, amount: true });

export const shareSchema = z.object({
  id: shareIdSchema,
  person: z.object({ id: userIdSchema, name: z.string() }),
  amount: z.number(),
  paidAt: z.date().nullable(),
  invoiced: z.boolean(),
});

export type Share = z.output<typeof shareSchema>;

export const settlementSchema = z.object({
  at: z.date(),
  by: z.string().nullable(),
  bandCut: z.number(),
  shares: z.array(shareSchema),
});

export type Settlement = z.output<typeof settlementSchema>;

export const tourGigBooksSchema = gigChoiceSchema.extend({
  confirmed: z.boolean(),
  expected: z.object({
    income: z.number().nullable(),
    travel: z.number().nullable(),
    support: z.number().nullable(),
    rent: z.number().nullable(),
  }),
  booked: z.array(bookedSchema),
  engineers: z.array(z.object({ id: userIdSchema, share: z.number().nullable() })),
  played: z.array(userIdSchema),
  former: z.array(z.object({ id: userIdSchema, name: z.string() })),
});

export type TourGigBooks = z.output<typeof tourGigBooksSchema>;

export const tourBooksSchema = z.object({
  gigs: z.array(tourGigBooksSchema),
  entries: z.array(ledgerEntrySchema),
  settlement: settlementSchema.nullable(),
});

export type TourBooks = z.output<typeof tourBooksSchema>;

const taskBase = { id: z.string(), dueDate: z.null(), level: z.enum(taskLevels) };

export const financeTaskSchema = z.discriminatedUnion("kind", [
  z.object({
    ...taskBase,
    kind: z.literal("settleGig"),
    gig: z.object({
      id: gigIdSchema,
      title: z.string(),
      date: z.string(),
      city: z.string().nullable(),
    }),
  }),
  z.object({ ...taskBase, kind: z.literal("settleTour"), gig: z.null(), tour: tourSchema }),
  z.object({ ...taskBase, kind: z.literal("todo"), gig: z.null(), open: z.number().int() }),
]);

export type FinanceTask = z.output<typeof financeTaskSchema>;

export const suggestedScopeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("gig"), gigId: gigIdSchema }),
  z.object({ kind: z.literal("tour"), tourId: tourIdSchema }),
]);
export type SuggestedScope = z.output<typeof suggestedScopeSchema>;
