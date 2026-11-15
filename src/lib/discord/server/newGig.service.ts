import type { NewGigInput } from "#lib/gig/gig.schema.js";
import type { Db } from "#lib/server/db.js";

import type { ReminderContext } from "./reminder.service";
import { announceRequest } from "./request.service";
import { announceStatus } from "./statusNotice.service";

type NewGig = { gigId: string; status: NewGigInput["status"]; actorName: string };

export async function announceNewGig(
  db: Db,
  { gigId, status, actorName }: NewGig,
  context: ReminderContext,
): Promise<void> {
  await (status === "confirmed"
    ? announceStatus(db, { gigId, status, actorName }, context)
    : announceRequest(db, gigId, context));
}
