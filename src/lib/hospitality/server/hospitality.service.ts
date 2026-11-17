import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { memberIds } from "#lib/user/server/user.service.js";

import type { AccommodationInput, HospitalityInput, LodgingInput } from "../hospitality.schema";
import { toHospitalityRow, toLodgingRow } from "./hospitality.mapper";

export function updateHospitality(
  db: Db,
  gigId: string,
  input: HospitalityInput,
): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Gig.where({ id: gigId }).update(toHospitalityRow(input))) !== null,
  );
}

async function replaceSpots(tx: Tx, gigId: string, spots: LodgingInput[]) {
  await tx.orm.Lodging.where({ gigId }).deleteAll();
  const placed = positioned({ gigId }, spots);
  await tx.orm.Lodging.createAndCount(placed.map((spot) => toLodgingRow(spot)));
  const guests = placed.flatMap((spot) =>
    spot.guestIds.map((userId) => ({ lodgingId: spot.id, gigId, userId })),
  );
  const members = await memberIds(
    tx,
    guests.map((guest) => guest.userId),
  );
  await tx.orm.LodgingGuest.createAndCount(guests.filter((guest) => members.has(guest.userId)));
}

export function updateAccommodation(
  db: Db,
  gigId: string,
  input: AccommodationInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).update({
      accommodationNotNeeded: input.notNeeded ? 1 : 0,
    });
    if (gig === null) {
      return false;
    }
    await replaceSpots(tx, gigId, input.spots);
    return true;
  });
}
