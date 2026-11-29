import { mimeTypeOf } from "#lib/attachment/attachment.js";
import type { GigChoice } from "#lib/gig/gig.types.js";
import { userIdSchema } from "#lib/ids.js";
import type { FileId, UserId } from "#lib/ids.js";
import type { Models, Scalars } from "#lib/server/db.js";

import type { Ownership } from "../entryAccess";
import type { LedgerEntryInput } from "../finance.schema";
import { ledgerEntrySchema, ownEntrySchema } from "../finance.types";
import type { LedgerEntry, OwnEntry } from "../finance.types";

export type EntryRow = Scalars<Models.LedgerEntry>;

const userOf = (id: string | null) => (id === null ? null : userIdSchema.parse(id));

function receiptOf({ fileId, fileName, mimeType, size }: EntryRow) {
  return fileId === null ? null : { name: fileName, mimeType, size };
}

export function toLedgerEntry(row: EntryRow, names: ReadonlyMap<UserId, string>): LedgerEntry {
  const heldById = userOf(row.heldById);
  return ledgerEntrySchema.parse({
    id: row.id,
    direction: row.direction,
    category: row.category,
    amount: row.amount,
    date: row.date,
    note: row.note,
    heldBy: heldById === null ? null : { id: heldById, name: names.get(heldById) ?? "" },
    createdById: row.createdById,
    settledAt: row.settledAt,
    receipt: receiptOf(row),
  });
}

export function toOwnEntry(
  row: EntryRow,
  names: ReadonlyMap<UserId, string>,
  gig: GigChoice,
): OwnEntry {
  return ownEntrySchema.parse({ ...toLedgerEntry(row, names), gig });
}

export function ownershipOf(row: EntryRow): Ownership {
  const heldById = userOf(row.heldById);
  return {
    direction: row.direction,
    heldBy: heldById === null ? null : { id: heldById },
    createdById: userOf(row.createdById),
    settledAt: row.settledAt,
  };
}

export function toEntryColumns({
  direction,
  category,
  amount,
  date,
  note,
  heldById,
}: LedgerEntryInput) {
  return { direction, category, amount, date, note, heldById };
}

export function toReceiptColumns(fileId: FileId, file: File) {
  return { fileId, fileName: file.name, mimeType: mimeTypeOf(file.name), size: file.size };
}

export const noReceipt = { fileId: null, fileName: null, mimeType: null, size: null };
