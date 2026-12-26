import { gigFolder, removeFolder } from "#lib/attachment/server/attachmentStore.js";
import { hasLedgerEntries } from "#lib/finance/server/ledger.service.js";
import { booksLocked } from "#lib/finance/server/settle.service.js";
import { tourIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import { keepingRoutesCurrent } from "./gigTour.service";

export async function deleteGig(
  db: Db,
  dataDir: string,
  id: GigId,
): Promise<"deleted" | "hasEntries"> {
  const outcome = await transaction(db, async (tx) => {
    if ((await hasLedgerEntries(tx, { gigId: id })) || (await booksLocked(tx, { gigId: id }))) {
      return "hasEntries" as const;
    }
    const gig = await tx.orm.Gig.where({ id }).select("tourId").first();
    const tourIds = [tourIdSchema.nullable().parse(gig?.tourId ?? null)];
    const deleted = await keepingRoutesCurrent(tx, { id, tourIds }, () =>
      tx.orm.Gig.where({ id }).deleteFirst(),
    );
    return deleted ? ("removed" as const) : ("deleted" as const);
  });
  if (outcome === "removed") {
    await removeFolder(dataDir, gigFolder(id));
    return "deleted";
  }
  return outcome;
}
