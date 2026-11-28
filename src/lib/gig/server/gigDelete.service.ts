import { gigFolder, removeFolder } from "#lib/attachment/server/attachmentStore.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import { keepingRoutesCurrent } from "./gigTour.service";

export async function deleteGig(db: Db, dataDir: string, id: string): Promise<void> {
  const deleted = await transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("tourId").first();
    const tourIds = [gig?.tourId ?? null];
    return keepingRoutesCurrent(tx, { id, tourIds }, () => tx.orm.Gig.where({ id }).delete());
  });
  if (deleted) {
    await removeFolder(dataDir, gigFolder(deleted.id));
  }
}
