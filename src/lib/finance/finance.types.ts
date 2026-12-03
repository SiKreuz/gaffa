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

const bookedSchema = ledgerEntrySchema.pick({ direction: true, category: true, amount: true });

export const shareSchema = z.object({
  id: shareIdSchema,
  person: z.object({ id: userIdSchema, name: z.string() }),
  amount: z.number(),
  paidAt: z.date().nullable(),
});

export type Share = z.output<typeof shareSchema>;

export const settlementSchema = z.object({
  at: z.date(),
  by: z.string().nullable(),
  bandCut: z.number(),
  shares: z.array(shareSchema),
});

export type Settlement = z.output<typeof settlementSchema>;

const payoutBase = {
  person: z.object({ id: userIdSchema, name: z.string() }),
  amount: z.number(),
  scope: entryScopeSchema,
  paidAt: z.date().nullable(),
  paidBy: z.string().nullable(),
};

export const shareItemSchema = z.object({
  kind: z.literal("share"),
  id: shareIdSchema,
  ...payoutBase,
});

export type ShareItem = z.output<typeof shareItemSchema>;

export const entryItemSchema = z.object({
  kind: z.literal("entry"),
  id: ledgerEntryIdSchema,
  direction: z.enum(ledgerDirections),
  category: z.enum(ledgerCategories),
  note: z.string(),
  ...payoutBase,
});

export type EntryItem = z.output<typeof entryItemSchema>;

const payoutItemSchema = z.discriminatedUnion("kind", [shareItemSchema, entryItemSchema]);

export type PayoutItem = z.output<typeof payoutItemSchema>;

export const payoutsSchema = z.object({
  open: z.array(payoutItemSchema),
  paid: z.array(payoutItemSchema),
});

export type Payouts = z.output<typeof payoutsSchema>;

export const tourGigBooksSchema = gigChoiceSchema.extend({
  confirmed: z.boolean(),
  expected: z.object({
    income: z.number().nullable(),
    travel: z.number().nullable(),
    support: z.number().nullable(),
    rent: z.number().nullable(),
  }),
  booked: z.array(bookedSchema),
  engineerId: userIdSchema.nullable(),
  engineerShare: z.number().nullable(),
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
  z.object({ ...taskBase, kind: z.literal("payouts"), gig: z.null(), people: z.number().int() }),
]);

export type FinanceTask = z.output<typeof financeTaskSchema>;

export const suggestedScopeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("gig"), gigId: gigIdSchema }),
  z.object({ kind: z.literal("tour"), tourId: tourIdSchema }),
]);
export type SuggestedScope = z.output<typeof suggestedScopeSchema>;
