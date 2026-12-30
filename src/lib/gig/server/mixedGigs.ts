import { or } from "@prisma/orm-sqlite/orm-client";

import type { UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

export function mixedGigs(db: Reader, soundEngineerId: UserId) {
  return db.orm.Gig.where({ soundEngineerId })
    .where((gig) => gig.status.neq("requested"))
    .where((gig) =>
      or(gig.status.neq("declined"), gig.requestedAt.isNull(), gig.venueAcceptedAt.isNotNull()),
    );
}
