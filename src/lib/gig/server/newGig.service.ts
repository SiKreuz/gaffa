import type { GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { venueName } from "#lib/venue/server/venue.service.js";

import type { NewGigInput } from "../gig.schema";
import { insertGig } from "./gig.service";
import type { NewGig } from "./gig.service";

type Asked = Pick<NewGig, "requestedAt" | "requestedById" | "followUpOn">;

export function createNewGig(
  db: Db,
  { title, date, venueId, status, answerBy = null }: NewGigInput,
  asked: Asked,
): Promise<{ id: GigId } | "unknownVenue" | "pastDate"> {
  if (asked.requestedAt !== undefined && asked.requestedAt !== null && date < asked.requestedAt) {
    return Promise.resolve("pastDate");
  }
  return transaction(db, async (tx) => {
    const venue = venueId === null ? "" : await venueName(tx, venueId);
    if (venue === undefined) {
      return "unknownVenue";
    }
    const id = await insertGig(tx, {
      title: title || venue,
      date,
      venueId,
      answerBy,
      status,
      ...asked,
    });
    return { id };
  });
}
