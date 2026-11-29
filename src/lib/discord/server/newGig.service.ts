import type { GigStatus } from "#lib/enums.js";
import type { GigId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";

import type { ReminderContext } from "./reminder.service";
import { announceRequest } from "./request.service";
import { announceStatus } from "./statusNotice.service";

type NewGig = { gigId: GigId; status: GigStatus; actorName: string };

export async function announceNewGig(
  db: Db,
  { gigId, status, actorName }: NewGig,
  context: ReminderContext,
): Promise<void> {
  if (status === "confirmed") {
    await announceStatus(db, { gigId, from: null, status, actorName }, context);
  } else if (status === "pending") {
    await announceRequest(db, gigId, context);
  }
}
