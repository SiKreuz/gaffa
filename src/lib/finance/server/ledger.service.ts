import { isSoundEngineerOf, mixesOnTour } from "#lib/gig/server/crewGig.service.js";
import { hasGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, ledgerEntryIdSchema, tourIdSchema } from "#lib/ids.js";
import type { GigId, LedgerEntryId, TourId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { hasTour } from "#lib/tour/server/tour.service.js";

import { lockedByChecks, mayChange } from "../entryAccess";
import type { ScopeIds } from "../entryScope";
import type { LedgerEntryInput } from "../finance.schema";
import { clearsBooking, noReceipt, ownershipOf, toEntryColumns } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";
import { inputRefusal, removeReceipt, withReceipt } from "./receipt.service";
import type { Actor, EntryOutcome, Written } from "./receipt.service";
import { booksLocked } from "./settle.service";

type Target = ScopeIds & { actor: Actor };

type Entry = Target & { id: LedgerEntryId };

const outcome = (result: EntryOutcome): Written => ({ outcome: result, previous: null });

function scopeOfRow(row: EntryRow): ScopeIds {
  if (row.gigId !== null) {
    return { gigId: gigIdSchema.parse(row.gigId) };
  }
  return row.tourId === null ? {} : { tourId: tourIdSchema.parse(row.tourId) };
}

const columnsOf = ({ gigId, tourId }: ScopeIds) => ({
  gigId: gigId ?? null,
  tourId: tourId ?? null,
});

export async function hasLedgerEntries(
  db: Reader,
  owner: { gigId: GigId } | { tourId: TourId },
): Promise<boolean> {
  return (await db.orm.LedgerEntry.where(owner).select("id").first()) !== null;
}

async function scopeRefusal(tx: Tx, scope: ScopeIds, actor: Actor): Promise<EntryOutcome | null> {
  const refusal = await accessRefusal(tx, scope, actor);
  if (refusal !== null) {
    return refusal;
  }
  return (await booksLocked(tx, scope)) ? "booksLocked" : null;
}

async function accessRefusal(tx: Tx, scope: ScopeIds, actor: Actor): Promise<EntryOutcome | null> {
  const crew = actor.access === "paidByMe";
  if (scope.gigId !== undefined) {
    const found = crew
      ? await isSoundEngineerOf(tx, scope.gigId, actor.id)
      : await hasGig(tx, scope.gigId);
    return found ? null : "notFound";
  }
  if (scope.tourId !== undefined) {
    const found = crew
      ? await mixesOnTour(tx, scope.tourId, actor.id)
      : await hasTour(tx, scope.tourId);
    return found ? null : "notFound";
  }
  return crew ? "refused" : null;
}

type Refusal = "settled" | "checked" | "refused" | "booksLocked";

async function stillMixes(tx: Tx, actor: Actor, row: EntryRow): Promise<boolean> {
  if (actor.access !== "paidByMe") {
    return true;
  }
  return (await accessRefusal(tx, scopeOfRow(row), actor)) === null;
}

async function refusalOf(tx: Tx, actor: Actor, row: EntryRow): Promise<Refusal | null> {
  if (row.settledAt !== null) {
    return "settled";
  }
  if (lockedByChecks(actor.access, actor.id, ownershipOf(row))) {
    return "checked";
  }
  if (!mayChange(actor.access, actor.id, ownershipOf(row)) || !(await stillMixes(tx, actor, row))) {
    return "refused";
  }
  return (await booksLocked(tx, scopeOfRow(row))) ? "booksLocked" : null;
}

export function addEntry(
  db: Db,
  dataDir: string,
  { actor, ...scope }: Target,
  input: LedgerEntryInput,
): Promise<EntryOutcome> {
  return withReceipt(dataDir, input.receipt, (receipt) =>
    transaction(db, async (tx) => {
      const refusal =
        (await scopeRefusal(tx, scope, actor)) ?? (await inputRefusal(tx, actor, input));
      if (refusal !== null) {
        return outcome(refusal);
      }
      await tx.orm.LedgerEntry.create({
        id: newId(ledgerEntryIdSchema),
        ...columnsOf(scope),
        createdById: actor.id,
        ...toEntryColumns(input),
        ...receipt,
      });
      return outcome("saved");
    }),
  );
}

export function updateEntry(
  db: Db,
  dataDir: string,
  { id, actor, ...scope }: Entry,
  input: LedgerEntryInput,
): Promise<EntryOutcome> {
  return withReceipt(dataDir, input.receipt, (receipt) =>
    transaction(db, async (tx) => {
      const row = await tx.orm.LedgerEntry.where({ id, ...columnsOf(scope) }).first();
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
      const unbooked = clearsBooking(row, input);
      const unbook = unbooked ? { bookedAt: null, bookedById: null } : {};
      await tx.orm.LedgerEntry.where({ id }).updateFirst({
        ...toEntryColumns(input),
        ...file,
        ...unbook,
      });
      return { outcome: unbooked ? "unbooked" : "saved", previous: replaced ? row.fileId : null };
    }),
  );
}

export async function deleteEntry(
  db: Db,
  dataDir: string,
  { id, actor, ...scope }: Entry,
): Promise<"deleted" | Refusal> {
  const result = await transaction(db, async (tx) => {
    const row = await tx.orm.LedgerEntry.where({ id, ...columnsOf(scope) }).first();
    if (row === null) {
      return { outcome: "deleted" as const, fileId: null };
    }
    const refusal = await refusalOf(tx, actor, row);
    if (refusal !== null) {
      return { outcome: refusal, fileId: null };
    }
    await tx.orm.LedgerEntry.where({ id }).deleteFirst();
    return { outcome: "deleted" as const, fileId: row.fileId };
  });
  if (result.fileId !== null) {
    await removeReceipt(dataDir, result.fileId);
  }
  return result.outcome;
}
