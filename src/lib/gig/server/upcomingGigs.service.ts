import { or } from "@prisma/orm-sqlite/orm-client";

import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";

export async function upcomingGigs(
  tx: Tx,
  today: Temporal.PlainDate,
): Promise<{ id: GigId; engineerId: UserId | null }[]> {
  const gigs = await tx.orm.Gig.where((gig) => or(gig.date.gte(today), gig.openUntil.gte(today)))
    .select("id", "soundEngineerId")
    .all();
  return gigs.map((gig) => ({
    id: gigIdSchema.parse(gig.id),
    engineerId: userIdSchema.nullable().parse(gig.soundEngineerId),
  }));
}
