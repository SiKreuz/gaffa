import { isSoundEngineerOf } from "#lib/gig/server/crewGig.service.js";
import { hasGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, ledgerEntryIdSchema } from "#lib/ids.js";
import type { GigId, LedgerEntryId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { mayChange } from "../entryAccess";
import type { LedgerEntryInput } from "../finance.schema";
import { noReceipt, ownershipOf, toEntryColumns } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";
import { inputRefusal, removeReceipt, withReceipt } from "./receipt.service";
import type { Actor, EntryOutcome, Written } from "./receipt.service";

type GigEntry = { gigId: GigId; id: LedgerEntryId; actor: Actor };

const outcome = (result: EntryOutcome): Written => ({ outcome: result, previous: null });

export async function hasLedgerEntries(db: Reader, gigId: GigId): Promise<boolean> {
  return (await db.orm.LedgerEntry.where({ gigId }).select("id").first()) !== null;
}

function mayBookOn(tx: Tx, gigId: GigId, actor: Actor): Promise<boolean> {
  return actor.access === "paidByMe" ? isSoundEngineerOf(tx, gigId, actor.id) : hasGig(tx, gigId);
}

async function stillMixes(tx: Tx, actor: Actor, row: EntryRow): Promise<boolean> {
  if (actor.access !== "paidByMe") {
    return true;
  }
  return row.gigId !== null && (await mayBookOn(tx, gigIdSchema.parse(row.gigId), actor));
}

async function refusalOf(
  tx: Tx,
  actor: Actor,
  row: EntryRow,
): Promise<"settled" | "refused" | null> {
  if (row.settledAt !== null) {
    return "settled";
  }
  if (!mayChange(actor.access, actor.id, ownershipOf(row)) || !(await stillMixes(tx, actor, row))) {
    return "refused";
  }
  return null;
}

export function addGigEntry(
  db: Db,
  dataDir: string,
  { gigId, actor }: { gigId: GigId; actor: Actor },
  input: LedgerEntryInput,
): Promise<EntryOutcome> {
  return withReceipt(dataDir, input.receipt, (receipt) =>
    transaction(db, async (tx) => {
      if (!(await mayBookOn(tx, gigId, actor))) {
        return outcome("notFound");
      }
      const refusal = await inputRefusal(tx, actor, input);
      if (refusal !== null) {
        return outcome(refusal);
      }
      await tx.orm.LedgerEntry.create({
        id: newId(ledgerEntryIdSchema),
        gigId,
        createdById: actor.id,
        ...toEntryColumns(input),
        ...receipt,
      });
      return outcome("saved");
    }),
  );
}

export function updateGigEntry(
  db: Db,
  dataDir: string,
  { gigId, id, actor }: GigEntry,
  input: LedgerEntryInput,
): Promise<EntryOutcome> {
  return withReceipt(dataDir, input.receipt, (receipt) =>
    transaction(db, async (tx) => {
      const row = await tx.orm.LedgerEntry.where({ id, gigId }).first();
      if (row === null) {
        return outcome("notFound");
      }
      const refusal =
        (await refusalOf(tx, actor, row)) ?? (await inputRefusal(tx, actor, input, row.category));
      if (refusal !== null) {
        return outcome(refusal);
      }
      const replaced = receipt !== undefined || input.removeReceipt;
      const file = receipt ?? (input.removeReceipt ? noReceipt : {});
      await tx.orm.LedgerEntry.where({ id }).update({ ...toEntryColumns(input), ...file });
      return { outcome: "saved", previous: replaced ? row.fileId : null };
    }),
  );
}

export async function deleteGigEntry(
  db: Db,
  dataDir: string,
  { gigId, id, actor }: GigEntry,
): Promise<"deleted" | "refused" | "settled"> {
  const result = await transaction(db, async (tx) => {
    const row = await tx.orm.LedgerEntry.where({ id, gigId }).first();
    if (row === null) {
      return { outcome: "deleted" as const, fileId: null };
    }
    const refusal = await refusalOf(tx, actor, row);
    if (refusal !== null) {
      return { outcome: refusal, fileId: null };
    }
    await tx.orm.LedgerEntry.where({ id }).delete();
    return { outcome: "deleted" as const, fileId: row.fileId };
  });
  if (result.fileId !== null) {
    await removeReceipt(dataDir, result.fileId);
  }
  return result.outcome;
}
