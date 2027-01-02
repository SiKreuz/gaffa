import { handOverBooks } from "#lib/finance/server/handOver.service.js";
import { handOverGuests } from "#lib/hospitality/server/hospitality.service.js";
import type { UserId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { handOverEngineer } from "#lib/tech/server/tech.service.js";
import { handOverSeats } from "#lib/travel/server/seat.service.js";

import type { MergeInput } from "../user.schema";
import { becomeCrew } from "./leaving.service";
import { hasAccount } from "./user.service";

async function isPlainMember(tx: Tx, id: UserId): Promise<boolean> {
  const member = tx.orm.User.where({ id, crew: false, roles: "[]" });
  return (await member.select("id").first()) !== null;
}

export function mergeIntoAccount(
  db: Db,
  { engineerId, accountId }: MergeInput,
  today = currentDay(),
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (
      (await hasAccount(tx, engineerId)) !== false ||
      (await hasAccount(tx, accountId)) !== true
    ) {
      return false;
    }
    await handOverEngineer(tx, engineerId, accountId);
    await handOverSeats(tx, engineerId, accountId);
    await handOverGuests(tx, engineerId, accountId);
    await handOverBooks(tx, engineerId, accountId);
    if (await isPlainMember(tx, accountId)) {
      await becomeCrew(tx, accountId, today);
    }
    await tx.orm.User.where({ id: engineerId }).deleteFirst();
    return true;
  });
}
