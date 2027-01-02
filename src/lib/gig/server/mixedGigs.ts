import type { UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

import { offeredGigs } from "./openOffers";

export function mixedGigs(db: Reader, userId: UserId) {
  return offeredGigs(db).where((gig) => gig.engineers.some({ userId }));
}
