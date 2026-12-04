import { mimeTypeOf } from "#lib/attachment/attachment.js";
import type { GigChoice } from "#lib/gig/gig.types.js";
import { gigIdSchema, tourIdSchema, userIdSchema } from "#lib/ids.js";
import type { FileId, GigId, TourId, UserId } from "#lib/ids.js";
import { dayText, toDay, toNullableDate } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";
import type { Tour } from "#lib/tour/tour.types.js";

import { changesBooking, storedPayLater } from "../checks";
import type { Ownership } from "../entryAccess";
import type { LedgerEntryInput } from "../finance.schema";
import { ledgerEntrySchema, scopedEntrySchema } from "../finance.types";
import type { EntryScope, LedgerEntry, ScopedEntry } from "../finance.types";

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
    date: dayText(row.date),
    note: row.note,
    heldBy: heldById === null ? null : { id: heldById, name: names.get(heldById) ?? "" },
    payLater: row.payLater,
    createdById: row.createdById,
    settledAt: toNullableDate(row.settledAt),
    filedAt: toNullableDate(row.filedAt),
    bookedAt: toNullableDate(row.bookedAt),
    receipt: receiptOf(row),
  });
}

export type Scopes = {
  gigs: ReadonlyMap<GigId, GigChoice>;
  tours: ReadonlyMap<TourId, Tour>;
};

export function scopeOf(
  row: Pick<EntryRow, "gigId" | "tourId">,
  { gigs, tours }: Scopes,
): EntryScope | undefined {
  if (row.gigId !== null) {
    const gig = gigs.get(gigIdSchema.parse(row.gigId));
    return gig && { kind: "gig", gig };
  }
  if (row.tourId !== null) {
    const tour = tours.get(tourIdSchema.parse(row.tourId));
    return tour && { kind: "tour", tour };
  }
  return { kind: "band" };
}

export function toScopedEntry(
  row: EntryRow,
  names: ReadonlyMap<UserId, string>,
  scope: EntryScope,
): ScopedEntry {
  return scopedEntrySchema.parse({ ...toLedgerEntry(row, names), scope });
}

export function ownershipOf(row: EntryRow): Ownership {
  const heldById = userOf(row.heldById);
  return {
    direction: row.direction,
    heldBy: heldById === null ? null : { id: heldById },
    payLater: row.payLater,
    createdById: userOf(row.createdById),
    settledAt: toNullableDate(row.settledAt),
    filedAt: toNullableDate(row.filedAt),
    bookedAt: toNullableDate(row.bookedAt),
  };
}

export function toEntryColumns({
  direction,
  category,
  amount,
  date,
  note,
  heldById,
  payLater,
}: LedgerEntryInput) {
  const stored = storedPayLater({ direction, heldById, payLater });
  return { direction, category, amount, date: toDay(date), note, heldById, payLater: stored };
}

export function clearsBooking(row: EntryRow, input: LedgerEntryInput): boolean {
  return row.bookedAt !== null && changesBooking({ ...row, date: dayText(row.date) }, input);
}

export function toReceiptColumns(fileId: FileId, file: File) {
  return { fileId, fileName: file.name, mimeType: mimeTypeOf(file.name), size: file.size };
}

export const noReceipt = { fileId: null, fileName: null, mimeType: null, size: null };
