import { hasLedgerEntries } from "#lib/finance/server/ledger.service.js";
import { isSettled } from "#lib/finance/server/settle.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { TourId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { setGigTravel } from "#lib/travel/server/travel.service.js";

import { readTourTravel } from "./tour.service";

export function deleteTour(db: Db, id: TourId): Promise<"deleted" | "hasEntries"> {
  return transaction(db, async (tx) => {
    if ((await hasLedgerEntries(tx, { tourId: id })) || (await isSettled(tx, { tourId: id }))) {
      return "hasEntries";
    }
    const travel = await readTourTravel(tx, id);
    if (travel) {
      const stops = await tx.orm.Gig.where({ tourId: id, ownTravel: false }).select("id").all();
      await Promise.all(
        stops.map((stop) => setGigTravel(tx, gigIdSchema.parse(stop.id), travel, false)),
      );
    }
    await tx.orm.Tour.where({ id }).deleteFirst();
    return "deleted";
  });
}
