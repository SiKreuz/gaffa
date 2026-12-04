import type { GigId, LodgingId } from "#lib/ids.js";
import { optionalTime, timeText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition } from "#lib/sort.js";

import type { LodgingInput } from "../hospitality.schema";
import { gigAccommodationSchema, gigHospitalitySchema } from "../hospitality.types";
import type { GigAccommodation, GigHospitality } from "../hospitality.types";

type GigScalars = Scalars<Models.Gig>;
type HospitalityRow = Pick<GigScalars, "catering" | "drinks" | "buyout" | "hospitalityNotes">;
type LodgingRow = Scalars<Models.Lodging> & {
  guests: Pick<Scalars<Models.LodgingGuest>, "userId">[];
};
type AccommodationRow = Pick<GigScalars, "accommodationNotNeeded"> & { lodgings: LodgingRow[] };

export function toGigHospitality(row: HospitalityRow): GigHospitality {
  return gigHospitalitySchema.parse({
    catering: row.catering,
    drinks: row.drinks,
    buyout: row.buyout,
    hospitalityNotes: row.hospitalityNotes,
  });
}

function toLodging(row: LodgingRow) {
  return {
    id: row.id,
    type: row.type,
    name: row.name,
    address: row.address,
    contact: row.contact,
    link: row.link,
    beds: row.beds,
    checkIn: timeText(row.checkIn),
    breakfast: row.breakfast,
    paid: row.paid,
    notes: row.notes,
    guestIds: row.guests.map((guest) => guest.userId),
    lat: row.lat,
    lon: row.lon,
  };
}

export function toGigAccommodation(row: AccommodationRow): GigAccommodation {
  return gigAccommodationSchema.parse({
    notNeeded: row.accommodationNotNeeded,
    spots: row.lodgings.toSorted(byPosition).map((lodging) => toLodging(lodging)),
  });
}

export function toLodgingRow(
  spot: LodgingInput & { id: LodgingId; gigId: GigId; position: number },
) {
  return {
    id: spot.id,
    gigId: spot.gigId,
    position: spot.position,
    type: spot.type,
    name: spot.name,
    address: spot.address,
    contact: spot.contact,
    link: spot.link,
    beds: spot.beds,
    checkIn: optionalTime(spot.checkIn),
    breakfast: spot.breakfast,
    paid: spot.paid,
    notes: spot.notes,
    lat: spot.lat,
    lon: spot.lon,
  };
}
