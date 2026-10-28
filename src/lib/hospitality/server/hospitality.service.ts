import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import type { AccommodationInput, HospitalityInput } from "../hospitality.schema";
import { toAccommodationRow, toHospitalityRow } from "./hospitality.mapper";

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

export function updateAccommodation(
  db: Db,
  gigId: string,
  input: AccommodationInput,
): Promise<boolean> {
  return transaction(
    db,
    async (tx) =>
      (await tx.orm.Gig.where({ id: gigId }).update(toAccommodationRow(input))) !== null,
  );
}
