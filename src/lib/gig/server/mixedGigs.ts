import { or } from "@prisma/orm-sqlite/orm-client";

import type { UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

export function mixedGigs(db: Reader, userId: UserId) {
  return db.orm.Gig.where((gig) => gig.engineers.some({ userId }))
    .where((gig) => gig.status.neq("requested"))
    .where((gig) =>
      or(gig.status.neq("declined"), gig.requestedAt.isNull(), gig.venueAcceptedAt.isNotNull()),
    );
}
