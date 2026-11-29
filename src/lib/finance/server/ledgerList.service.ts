import { and, or } from "@prisma/orm-sqlite/orm-client";

import { gigChoices } from "#lib/gig/server/gigChoice.service.js";
import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";
import { userNames } from "#lib/user/server/user.service.js";

import type { LedgerEntry, OwnEntry } from "../finance.types";
import { toLedgerEntry, toOwnEntry } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";

function namesOf(db: Reader, rows: readonly EntryRow[]): Promise<Map<UserId, string>> {
  const ids = rows.flatMap((row) => (row.heldById === null ? [] : [row.heldById]));
  return userNames(
    db,
    ids.map((id) => userIdSchema.parse(id)),
  );
}

export async function listGigEntries(db: Reader, gigId: GigId): Promise<LedgerEntry[]> {
  const rows = await db.orm.LedgerEntry.where({ gigId })
    .orderBy((entry) => entry.date.asc())
    .orderBy((entry) => entry.id.asc())
    .all();
  const names = await namesOf(db, rows);
  return rows.map((row) => toLedgerEntry(row, names));
}

function ownEntryRows(db: Reader, userId: UserId) {
  return db.orm.LedgerEntry.where((entry) =>
    or(entry.heldById.eq(userId), and(entry.heldById.isNull(), entry.createdById.eq(userId))),
  )
    .where((entry) => entry.gigId.isNotNull())
    .orderBy((entry) => entry.date.desc())
    .orderBy((entry) => entry.id.desc());
}

export async function listOwnEntries(
  db: Reader,
  userId: UserId,
  gigId?: GigId,
): Promise<OwnEntry[]> {
  const query = ownEntryRows(db, userId);
  const rows = await (gigId === undefined ? query : query.where({ gigId })).all();
  const gigIds = rows.flatMap((row) => (row.gigId === null ? [] : [gigIdSchema.parse(row.gigId)]));
  const [names, gigs] = await Promise.all([namesOf(db, rows), gigChoices(db, gigIds)]);
  const gigById = new Map(gigs.map((gig) => [gig.id, gig]));
  return rows.flatMap((row) => {
    const gig = row.gigId === null ? undefined : gigById.get(gigIdSchema.parse(row.gigId));
    return gig ? [toOwnEntry(row, names, gig)] : [];
  });
}
