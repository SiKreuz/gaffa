import { hasLedgerEntries } from "#lib/finance/server/ledger.service.js";
import { isSettled } from "#lib/finance/server/settle.service.js";
import { keepingTourEstimatesCurrent } from "#lib/gig/server/frozenEstimate.service.js";
import { keepingTourRoutesCurrent } from "#lib/gig/server/gigTour.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { TourId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import type { AutoRoutes } from "#lib/travel/server/autoRoute.js";
import { setGigTravel } from "#lib/travel/server/travel.service.js";

import { readTourTravel } from "./tour.service";

type DeleteOutcome = "deleted" | "hasEntries";

export function deleteTour(db: Db, id: TourId): Promise<DeleteOutcome> {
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
    await keepingTourRoutesCurrent(tx, id, () => tx.orm.Tour.where({ id }).deleteFirst());
    return "deleted";
  });
}

export async function deleteTourAndReroute(
  db: Db,
  id: TourId,
  updateRoutes: AutoRoutes["updateRoutes"],
): Promise<DeleteOutcome> {
  const stops = await db.orm.Gig.where({ tourId: id }).select("id").all();
  return keepingTourEstimatesCurrent(db, id, async () => {
    const outcome = await deleteTour(db, id);
    if (outcome === "deleted") {
      await updateRoutes(stops.map((stop) => gigIdSchema.parse(stop.id)));
    }
    return outcome;
  });
}
