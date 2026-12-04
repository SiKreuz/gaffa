import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { venueName } from "#lib/venue/server/venue.service.js";

import type { ImportGigInput } from "../gig.schema";
import { insertGig } from "./gig.service";

export function createImportedGig(
  db: Db,
  { title, date, venueId, status, answerBy = null }: ImportGigInput,
): Promise<{ id: GigId } | "unknownVenue"> {
  return transaction(db, async (tx) => {
    const venue = venueId === null ? "" : await venueName(tx, venueId);
    if (venue === undefined) {
      return "unknownVenue";
    }
    const id = await insertGig(tx, { title: title || venue, date, venueId, answerBy, status });
    return { id };
  });
}
