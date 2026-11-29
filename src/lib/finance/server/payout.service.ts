import { or } from "@prisma/orm-sqlite/orm-client";

import { userIdSchema } from "#lib/ids.js";
import type { UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { userNames } from "#lib/user/server/user.service.js";

import type { PayoutInput } from "../finance.schema";
import { payoutsSchema } from "../finance.types";
import type { PayoutItem, Payouts } from "../finance.types";
import { scopeOf } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";
import { scopesFor } from "./ledgerList.service";
import { toEntryItem, toShareItem } from "./payout.mapper";
import type { ShareRow } from "./payout.mapper";

type PayoutRef = PayoutInput["items"][number];

type HeldRow = EntryRow & { heldById: string };

const isHeld = (row: EntryRow): row is HeldRow => row.heldById !== null;

async function entryRows(db: Reader, since: Date) {
  const rows = await db.orm.LedgerEntry.where((entry) => entry.heldById.isNotNull())
    .where((entry) => or(entry.settledAt.isNull(), entry.settledAt.gte(since)))
    .all();
  const held = rows.filter((row) => isHeld(row));
  return {
    open: held.filter((row) => row.settledAt === null),
    paid: held.filter((row) => row.settledAt !== null),
  };
}

async function shareRows(db: Reader, since: Date) {
  const [open, paid] = await Promise.all([
    db.orm.Share.where((share) => share.paidAt.isNull())
      .where((share) => share.amount.gt(0))
      .all(),
    db.orm.Share.where((share) => share.paidAt.gte(since)).all(),
  ]);
  return { open, paid };
}

function peopleOf(entries: readonly HeldRow[], shares: readonly ShareRow[]): UserId[] {
  return [
    ...entries.flatMap((row) => [row.heldById, row.settledById ?? []].flat()),
    ...shares.flatMap((row) => [row.userId, row.paidById ?? []].flat()),
  ].map((id) => userIdSchema.parse(id));
}

const latestFirst = (a: PayoutItem, b: PayoutItem) =>
  (b.paidAt?.getTime() ?? 0) - (a.paidAt?.getTime() ?? 0);

export async function listPayouts(db: Reader, paidSince: Date): Promise<Payouts> {
  const [entries, shares] = await Promise.all([entryRows(db, paidSince), shareRows(db, paidSince)]);
  const allEntries = [...entries.open, ...entries.paid];
  const allShares = [...shares.open, ...shares.paid];
  const [names, scopes] = await Promise.all([
    userNames(db, peopleOf(allEntries, allShares)),
    scopesFor(db, [...allEntries, ...allShares]),
  ]);
  const items = (entryList: readonly HeldRow[], shareList: readonly ShareRow[]): PayoutItem[] => [
    ...shareList.flatMap((row) => {
      const scope = scopeOf(row, scopes);
      return scope ? [toShareItem(row, names, scope)] : [];
    }),
    ...entryList.flatMap((row) => {
      const scope = scopeOf(row, scopes);
      return scope ? [toEntryItem(row, names, scope)] : [];
    }),
  ];
  return payoutsSchema.parse({
    open: items(entries.open, shares.open),
    paid: items(entries.paid, shares.paid).toSorted(latestFirst),
  });
}

const idsOf = (items: readonly PayoutRef[], kind: PayoutRef["kind"]) =>
  items.filter((item) => item.kind === kind).map((item) => item.id);

export async function markPaid(db: Db, items: readonly PayoutRef[], by: UserId): Promise<void> {
  const at = new Date();
  await transaction(db, async (tx) => {
    await tx.orm.LedgerEntry.where((entry) => entry.id.in(idsOf(items, "entry")))
      .where((entry) => entry.heldById.isNotNull())
      .where((entry) => entry.settledAt.isNull())
      .updateAll({ settledAt: at, settledById: by });
    await tx.orm.Share.where((share) => share.id.in(idsOf(items, "share")))
      .where((share) => share.paidAt.isNull())
      .where((share) => share.amount.gt(0))
      .updateAll({ paidAt: at, paidById: by });
  });
}

export async function markUnpaid(db: Db, items: readonly PayoutRef[]): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.LedgerEntry.where((entry) => entry.id.in(idsOf(items, "entry"))).updateAll({
      settledAt: null,
      settledById: null,
    });
    await tx.orm.Share.where((share) => share.id.in(idsOf(items, "share"))).updateAll({
      paidAt: null,
      paidById: null,
    });
  });
}
