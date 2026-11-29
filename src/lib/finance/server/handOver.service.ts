import type { UserId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";

export async function handOverBooks(tx: Tx, fromId: UserId, toId: UserId): Promise<void> {
  await tx.orm.LedgerEntry.where({ heldById: fromId }).updateAll({ heldById: toId });
  await tx.orm.LedgerEntry.where({ createdById: fromId }).updateAll({ createdById: toId });
  await tx.orm.LedgerEntry.where({ settledById: fromId }).updateAll({ settledById: toId });
  await tx.orm.Share.where({ userId: fromId }).updateAll({ userId: toId });
  await tx.orm.Share.where({ paidById: fromId }).updateAll({ paidById: toId });
  await tx.orm.Gig.where({ settledById: fromId }).updateAll({ settledById: toId });
  await tx.orm.Tour.where({ settledById: fromId }).updateAll({ settledById: toId });
}
