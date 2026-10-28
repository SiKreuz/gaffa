import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { AccommodationInput, HospitalityInput } from "../hospitality.schema";
import { toAccommodationRow, toHospitalityRow } from "./hospitality.mapper";

export async function updateHospitality(db: Db, gigId: string, input: HospitalityInput) {
  await transaction(db, (tx) => tx.orm.Gig.where({ id: gigId }).update(toHospitalityRow(input)));
}

export async function updateAccommodation(db: Db, gigId: string, input: AccommodationInput) {
  await transaction(db, (tx) => tx.orm.Gig.where({ id: gigId }).update(toAccommodationRow(input)));
}
