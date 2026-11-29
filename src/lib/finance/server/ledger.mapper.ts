import type { Models, Scalars } from "#lib/server/db.js";

import { ledgerEntrySchema } from "../finance.types";
import type { LedgerEntry } from "../finance.types";

export function toLedgerEntry(row: Scalars<Models.LedgerEntry>): LedgerEntry {
  return ledgerEntrySchema.parse({
    id: row.id,
    direction: row.direction,
    category: row.category,
    amount: row.amount,
    date: row.date,
    note: row.note,
  });
}
