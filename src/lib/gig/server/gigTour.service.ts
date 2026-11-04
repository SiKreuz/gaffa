import type { Tx } from "#lib/server/db.js";
import { readTourTravel, setTourTravel } from "#lib/tour/server/tour.service.js";
import { readGigTravel, setGigTravel } from "#lib/travel/server/travel.service.js";
import { hasTravel, noTravel, sameTravel } from "#lib/travel/travel.js";

type TourMembership = { tourId: string | null; ownTravel: number };

async function leaveTour(tx: Tx, gigId: string, { tourId, ownTravel }: TourMembership) {
  if (tourId === null || ownTravel === 1) {
    return;
  }
  const travel = await readTourTravel(tx, tourId);
  if (travel) {
    await setGigTravel(tx, gigId, travel, false);
  }
}

async function joinTour(tx: Tx, gigId: string, tourId: string) {
  const own = await readGigTravel(tx, gigId);
  const tour = await readTourTravel(tx, tourId);
  if (!own || !tour) {
    return;
  }
  if (!hasTravel(tour) && hasTravel(own)) {
    await setTourTravel(tx, tourId, own);
  }
  const follows = !hasTravel(own) || !hasTravel(tour) || sameTravel(own, tour);
  await setGigTravel(tx, gigId, follows ? noTravel : own, !follows);
}

export async function changeTour(
  tx: Tx,
  gigId: string,
  before: TourMembership,
  tourId: string | null,
) {
  await leaveTour(tx, gigId, before);
  const keepsOverride = before.tourId !== null && before.ownTravel === 1;
  if (tourId !== null && !keepsOverride) {
    await joinTour(tx, gigId, tourId);
  }
}
