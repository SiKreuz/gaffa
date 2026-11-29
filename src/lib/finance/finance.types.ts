import { z } from "zod";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import { ledgerEntryIdSchema } from "#lib/ids.js";

export const ledgerEntrySchema = z.object({
  id: ledgerEntryIdSchema,
  direction: z.enum(ledgerDirections),
  category: z.enum(ledgerCategories),
  amount: z.number(),
  date: z.string(),
  note: z.string(),
});

export type LedgerEntry = z.output<typeof ledgerEntrySchema>;
