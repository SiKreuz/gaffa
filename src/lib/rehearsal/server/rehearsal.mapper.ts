import type { Models, Scalars } from "#lib/server/db.js";

import { rehearsalSchema } from "../rehearsal.types";
import type { Rehearsal } from "../rehearsal.types";

export function toRehearsal(row: Scalars<Models.Rehearsal>): Rehearsal {
  return rehearsalSchema.parse({
    id: row.id,
    date: row.date,
    start: row.start,
    end: row.end,
    place: row.place,
    notes: row.notes,
    cancelled: row.cancelledAt !== null,
  });
}
