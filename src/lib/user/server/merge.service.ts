import { handOverBooks } from "#lib/finance/server/handOver.service.js";
import { handOverGuests } from "#lib/hospitality/server/hospitality.service.js";
import type { UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { handOverEngineer } from "#lib/tech/server/tech.service.js";
import { handOverSeats } from "#lib/travel/server/seat.service.js";

import type { MergeInput } from "../user.schema";

async function hasLogin(tx: Tx, id: UserId): Promise<boolean | undefined> {
  const user = await tx.orm.User.where({ id }).select("subject").first();
  return user === null ? undefined : user.subject !== null;
}

async function handOver(tx: Tx, fromId: UserId, toId: UserId | null) {
  await handOverEngineer(tx, fromId, toId);
  await handOverSeats(tx, fromId, toId);
  await handOverGuests(tx, fromId, toId);
}

export function mergeIntoAccount(db: Db, { engineerId, accountId }: MergeInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    if ((await hasLogin(tx, engineerId)) !== false || (await hasLogin(tx, accountId)) !== true) {
      return false;
    }
    await handOver(tx, engineerId, accountId);
    await handOverBooks(tx, engineerId, accountId);
    await tx.orm.User.where({ id: accountId, crew: false, roles: "[]" }).updateFirst({
      crew: true,
    });
    await tx.orm.User.where({ id: engineerId }).deleteFirst();
    return true;
  });
}

export async function removeCrewWithoutAccount(db: Db, id: UserId): Promise<void> {
  await transaction(db, async (tx) => {
    if ((await hasLogin(tx, id)) !== false) {
      return;
    }
    await handOver(tx, id, null);
    await tx.orm.User.where({ id }).deleteFirst();
  });
}
