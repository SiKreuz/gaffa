import type { GigId, UserId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import { booksLocked } from "./settle.service";

export type EngineerShareOutcome = "saved" | "notFound" | "booksLocked" | "invalid";

type FixedShare = { gigId: GigId; userId: UserId; amount: number | null };

export function setEngineerShare(
  db: Db,
  { gigId, userId, amount }: FixedShare,
): Promise<EngineerShareOutcome> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("houseEngineer").first();
    if (gig === null) {
      return "notFound";
    }
    if (await booksLocked(tx, { gigId })) {
      return "booksLocked";
    }
    if (gig.houseEngineer) {
      return "invalid";
    }
    const saved = await tx.orm.GigEngineer.where({ gigId, userId }).updateFirst({ share: amount });
    return saved === null ? "invalid" : "saved";
  });
}
