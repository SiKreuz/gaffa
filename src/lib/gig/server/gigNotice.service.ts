import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

export function claimRequestPost(db: Db, id: string, at: Date): Promise<boolean> {
  return transaction(db, async (tx) => {
    const claimed = await tx.orm.Gig.where({ id, status: "pending" })
      .where((gig) => gig.requestAnnouncedAt.isNull())
      .updateAndCount({ requestAnnouncedAt: at });
    return claimed === 1;
  });
}

export async function releaseRequestPost(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).update({ requestAnnouncedAt: null }));
}
