import type { ContactSummary } from "#lib/contact/contact.types.js";
import { isSettled } from "#lib/finance/server/settle.service.js";
import type { GigId, TourId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";
import { hasTour } from "#lib/tour/server/tour.service.js";

import { insertGig } from "./gig.service";
import type { NewGig } from "./gig.service";
import { setBooker } from "./gigContact.service";
import { changeTour, keepingRoutesCurrent } from "./gigTour.service";

export type TourRefusal = "unknownTour" | "tourSettled";

export async function tourRefusal(tx: Tx, tourId: TourId | null): Promise<TourRefusal | undefined> {
  if (tourId === null) {
    return;
  }
  if (!(await hasTour(tx, tourId))) {
    return "unknownTour";
  }
  return (await isSettled(tx, { tourId })) ? "tourSettled" : undefined;
}

async function joinTour(tx: Tx, id: GigId, tourId: TourId) {
  await keepingRoutesCurrent(tx, { id, tourIds: [tourId] }, async () => {
    await tx.orm.Gig.where({ id }).updateFirst({ tourId });
    await changeTour(tx, id, { tourId: null, ownTravel: false }, tourId);
  });
}

export async function insertNewGig(
  tx: Tx,
  { tourId = null, ...gig }: NewGig,
  booker: ContactSummary | undefined,
): Promise<GigId> {
  const id = await insertGig(tx, gig);
  if (tourId !== null) {
    await joinTour(tx, id, tourId);
  }
  await setBooker(tx, id, booker);
  return id;
}
