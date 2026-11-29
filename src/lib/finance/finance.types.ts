import { z } from "zod";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import { ledgerEntryIdSchema, userIdSchema } from "#lib/ids.js";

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

export const ownEntrySchema = ledgerEntrySchema.extend({ gig: gigChoiceSchema });

export type OwnEntry = z.output<typeof ownEntrySchema>;
