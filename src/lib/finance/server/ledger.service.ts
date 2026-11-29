import { hasGig } from "#lib/gig/server/gig.service.js";
import { ledgerEntryIdSchema } from "#lib/ids.js";
import type { GigId, LedgerEntryId, UserId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";

import type { LedgerEntryInput } from "../finance.schema";
import type { LedgerEntry } from "../finance.types";
import { toLedgerEntry } from "./ledger.mapper";

type GigEntry = { gigId: GigId; id: LedgerEntryId };

export async function listGigEntries(db: Reader, gigId: GigId): Promise<LedgerEntry[]> {
  const rows = await db.orm.LedgerEntry.where({ gigId })
    .orderBy((entry) => entry.date.asc())
    .orderBy((entry) => entry.id.asc())
    .all();
  return rows.map((row) => toLedgerEntry(row));
}

export async function hasLedgerEntries(db: Reader, gigId: GigId): Promise<boolean> {
  return (await db.orm.LedgerEntry.where({ gigId }).select("id").first()) !== null;
}

export function addGigEntry(
  db: Db,
  { gigId, createdById }: { gigId: GigId; createdById: UserId },
  input: LedgerEntryInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    await tx.orm.LedgerEntry.create({
      id: newId(ledgerEntryIdSchema),
      gigId,
      createdById,
      ...input,
    });
    return true;
  });
}

export function updateGigEntry(
  db: Db,
  { gigId, id }: GigEntry,
  input: LedgerEntryInput,
): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.LedgerEntry.where({ id, gigId }).update(input)) !== null,
  );
}

export async function deleteGigEntry(db: Db, { gigId, id }: GigEntry): Promise<void> {
  await transaction(db, (tx) => tx.orm.LedgerEntry.where({ id, gigId }).delete());
}
