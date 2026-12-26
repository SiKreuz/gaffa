import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import { booksLocked } from "./settle.service";

export type EngineerShareOutcome = "saved" | "notFound" | "booksLocked" | "invalid";

export function setEngineerShare(
  db: Db,
  gigId: GigId,
  amount: number | null,
): Promise<EngineerShareOutcome> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId })
      .select("soundEngineerId", "houseEngineer")
      .first();
    if (gig === null) {
      return "notFound";
    }
    if (await booksLocked(tx, { gigId })) {
      return "booksLocked";
    }
    if (gig.houseEngineer || gig.soundEngineerId === null) {
      return "invalid";
    }
    await tx.orm.Gig.where({ id: gigId }).updateFirst({ engineerShare: amount });
    return "saved";
  });
}
