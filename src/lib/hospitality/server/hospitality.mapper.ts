import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition } from "#lib/sort.js";

import type { HospitalityInput, LodgingInput } from "../hospitality.schema";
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
    catering: row.catering === 1,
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
    checkIn: row.checkIn,
    breakfast: row.breakfast === 1,
    paid: row.paid === 1,
    notes: row.notes,
    guestIds: row.guests.map((guest) => guest.userId),
  };
}

export function toGigAccommodation(row: AccommodationRow): GigAccommodation {
  return gigAccommodationSchema.parse({
    notNeeded: row.accommodationNotNeeded === 1,
    spots: row.lodgings.toSorted(byPosition).map((lodging) => toLodging(lodging)),
  });
}

export function toHospitalityRow(input: HospitalityInput) {
  return { ...input, catering: input.catering ? 1 : 0 };
}

export function toLodgingRow(spot: LodgingInput & { id: string; gigId: string; position: number }) {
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
    checkIn: spot.checkIn,
    breakfast: spot.breakfast ? 1 : 0,
    paid: spot.paid ? 1 : 0,
    notes: spot.notes,
  };
}
