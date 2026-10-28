import type { Models, Scalars } from "#lib/server/db.js";

import type { AccommodationInput, HospitalityInput } from "../hospitality.schema";
import { gigAccommodationSchema, gigHospitalitySchema } from "../hospitality.types";
import type { GigAccommodation, GigHospitality } from "../hospitality.types";

type GigScalars = Scalars<Models.Gig>;
type HospitalityRow = Pick<GigScalars, "catering" | "drinks" | "buyout" | "hospitalityNotes">;
type AccommodationRow = Pick<
  GigScalars,
  | "accommodationType"
  | "accommodationName"
  | "accommodationAddress"
  | "accommodationLink"
  | "beds"
  | "checkIn"
  | "breakfast"
  | "accommodationPaid"
  | "accommodationNotes"
>;

export function toGigHospitality(row: HospitalityRow): GigHospitality {
  return gigHospitalitySchema.parse({
    catering: row.catering === 1,
    drinks: row.drinks,
    buyout: row.buyout,
    hospitalityNotes: row.hospitalityNotes,
  });
}

export function toGigAccommodation(row: AccommodationRow): GigAccommodation {
  return gigAccommodationSchema.parse({
    accommodationType: row.accommodationType,
    accommodationName: row.accommodationName,
    accommodationAddress: row.accommodationAddress,
    accommodationLink: row.accommodationLink,
    beds: row.beds,
    checkIn: row.checkIn,
    breakfast: row.breakfast === 1,
    accommodationPaid: row.accommodationPaid === 1,
    accommodationNotes: row.accommodationNotes,
  });
}

export function toHospitalityRow(input: HospitalityInput) {
  return { ...input, catering: input.catering ? 1 : 0 };
}

export function toAccommodationRow(input: AccommodationInput) {
  return {
    ...input,
    breakfast: input.breakfast ? 1 : 0,
    accommodationPaid: input.accommodationPaid ? 1 : 0,
  };
}
