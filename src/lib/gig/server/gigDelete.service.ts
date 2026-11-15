import { gigFolder, removeFolder } from "#lib/attachment/server/attachmentStore.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

export async function deleteGig(db: Db, dataDir: string, id: string): Promise<void> {
  const deleted = await transaction(db, (tx) => tx.orm.Gig.where({ id }).delete());
  if (deleted) {
    await removeFolder(dataDir, gigFolder(deleted.id));
  }
}
