import { and, or } from "@prisma/orm-sqlite/orm-client";

import { gigChoices } from "#lib/gig/server/gigChoice.service.js";
import { gigIdSchema, tourIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, TourId, UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";
import { tourChoices } from "#lib/tour/server/tour.service.js";
import { userNames } from "#lib/user/server/user.service.js";

import { ownEntrySchema } from "../finance.types";
import type { LedgerEntry, OwnEntry, ScopedEntry } from "../finance.types";
import { scopeOf, toLedgerEntry, toScopedEntry } from "./ledger.mapper";
import type { EntryRow, Scopes } from "./ledger.mapper";
import { lockedScopes } from "./settle.service";

export function namesOf(db: Reader, rows: readonly EntryRow[]): Promise<Map<UserId, string>> {
  const ids = rows.flatMap((row) => (row.heldById === null ? [] : [row.heldById]));
  return userNames(
    db,
    ids.map((id) => userIdSchema.parse(id)),
  );
}

async function listByDate(db: Reader, owner: { gigId: GigId } | { tourId: TourId }) {
  const rows = await db.orm.LedgerEntry.where(owner)
    .orderBy((entry) => entry.date.asc())
    .orderBy((entry) => entry.id.asc())
    .all();
  const names = await namesOf(db, rows);
  return rows.map((row) => toLedgerEntry(row, names));
}

export function listGigEntries(db: Reader, gigId: GigId): Promise<LedgerEntry[]> {
  return listByDate(db, { gigId });
}

export function listTourEntries(db: Reader, tourId: TourId): Promise<LedgerEntry[]> {
  return listByDate(db, { tourId });
}

export async function scopesFor(
  db: Reader,
  rows: readonly Pick<EntryRow, "gigId" | "tourId">[],
): Promise<Scopes> {
  const gigIds = rows.flatMap((row) => (row.gigId === null ? [] : [gigIdSchema.parse(row.gigId)]));
  const tourIds = rows.flatMap((row) =>
    row.tourId === null ? [] : [tourIdSchema.parse(row.tourId)],
  );
  const [gigs, tours] = await Promise.all([gigChoices(db, gigIds), tourChoices(db, tourIds)]);
  return {
    gigs: new Map(gigs.map((gig) => [gig.id, gig])),
    tours: new Map(tours.map((tour) => [tour.id, tour])),
  };
}

async function withScopes(db: Reader, rows: readonly EntryRow[]): Promise<ScopedEntry[]> {
  const [names, scopes] = await Promise.all([namesOf(db, rows), scopesFor(db, rows)]);
  return rows.flatMap((row) => {
    const scope = scopeOf(row, scopes);
    return scope ? [toScopedEntry(row, names, scope)] : [];
  });
}

function newestFirst(db: Reader) {
  return db.orm.LedgerEntry.orderBy((entry) => entry.date.desc()).orderBy((entry) =>
    entry.id.desc(),
  );
}

export async function listOwnEntries(
  db: Reader,
  userId: UserId,
  gigId?: GigId,
): Promise<OwnEntry[]> {
  const query = newestFirst(db).where((entry) =>
    or(entry.heldById.eq(userId), and(entry.heldById.isNull(), entry.createdById.eq(userId))),
  );
  const rows = await (gigId === undefined ? query : query.where({ gigId })).all();
  const entries = await withScopes(db, rows);
  const isLocked = await lockedScopes(
    db,
    entries.map((entry) => entry.scope),
  );
  return entries.map((entry) =>
    ownEntrySchema.parse({ ...entry, booksLocked: isLocked(entry.scope) }),
  );
}

export async function listAllEntries(db: Reader): Promise<ScopedEntry[]> {
  return withScopes(db, await newestFirst(db).all());
}
