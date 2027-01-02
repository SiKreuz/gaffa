import { or } from "@prisma/orm-sqlite/orm-client";

import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";

export async function upcomingGigs(
  tx: Tx,
  today: Temporal.PlainDate,
): Promise<{ id: GigId; engineerIds: UserId[] }[]> {
  const gigs = await tx.orm.Gig.where((gig) => or(gig.date.gte(today), gig.openUntil.gte(today)))
    .select("id")
    .include("engineers", (engineer) => engineer.select("userId"))
    .all();
  return gigs.map((gig) => ({
    id: gigIdSchema.parse(gig.id),
    engineerIds: gig.engineers.map((engineer) => userIdSchema.parse(engineer.userId)),
  }));
}
