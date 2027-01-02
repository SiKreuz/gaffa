import type { GigId, UserId } from "#lib/ids.js";

import { transaction } from "./db";
import type { Db } from "./db";

export async function addGigEngineer(
  db: Db,
  gigId: GigId,
  userId: UserId,
  share: number | null = null,
): Promise<void> {
  await transaction(db, (tx) => tx.orm.GigEngineer.create({ gigId, userId, share }));
}
