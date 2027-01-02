import { not, or } from "@prisma/orm-sqlite/orm-client";
import type { ModelAccessor } from "@prisma/orm-sqlite/orm-client";

import type { Contract, Reader } from "#lib/server/db.js";

export function hasEngineer(gig: ModelAccessor<Contract, "Gig">) {
  return gig.engineers.some((link) => link.user.some((user) => user.deletedAt.isNull()));
}

export function offeredGigs(db: Reader) {
  return db.orm.Gig.where((gig) => gig.status.neq("requested")).where((gig) =>
    or(gig.status.neq("declined"), gig.requestedAt.isNull(), gig.venueAcceptedAt.isNotNull()),
  );
}

export function answerableGigs(db: Reader, today: Temporal.PlainDate) {
  return db.orm.Gig.where((gig) => gig.status.in(["pending", "confirmed"])).where((gig) =>
    gig.date.gte(today),
  );
}

export function openOffers(db: Reader, today: Temporal.PlainDate) {
  return answerableGigs(db, today)
    .where({ houseEngineer: false })
    .where((gig) => not(hasEngineer(gig)));
}
