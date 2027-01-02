import type { Reader } from "#lib/server/db.js";

export function answerableGigs(db: Reader, today: Temporal.PlainDate) {
  return db.orm.Gig.where((gig) => gig.status.in(["pending", "confirmed"])).where((gig) =>
    gig.date.gte(today),
  );
}

export function openOffers(db: Reader, today: Temporal.PlainDate) {
  return answerableGigs(db, today)
    .where({ houseEngineer: false })
    .where((gig) => gig.engineers.none());
}
