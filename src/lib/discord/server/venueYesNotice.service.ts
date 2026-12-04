import type { GigStatus } from "#lib/enums.js";
import type { GigId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import type { Db } from "#lib/server/db.js";

import type { ReminderContext } from "./reminder.service";
import { reminderContext } from "./reminderContext";
import { announceRequest, refreshRequestMessage } from "./request.service";
import { announceStatus } from "./statusNotice.service";

type VenueYesNotice = { gigId: GigId; next: "confirm" | "offer"; actorName: string };

export async function announceVenueYes(
  db: Db,
  { gigId, next, actorName }: VenueYesNotice,
  context: ReminderContext,
): Promise<void> {
  if (next === "offer") {
    await announceRequest(db, gigId, context);
    return;
  }
  await announceStatus(db, { gigId, from: "requested", status: "confirmed", actorName }, context);
}

type Withdrawals = { withdrawn: readonly { id: GigId; from: GigStatus }[]; actorName: string };

async function refreshed(db: Db, id: GigId, context: ReminderContext): Promise<void> {
  try {
    await refreshRequestMessage(db, id, context);
  } catch (error: unknown) {
    console.error("Discord request refresh failed", error);
  }
}

export async function announceWithdrawals(
  db: Db,
  { withdrawn, actorName }: Withdrawals,
  context: ReminderContext,
): Promise<void> {
  await Promise.all(
    withdrawn.map(async ({ id, from }) => {
      await announceStatus(db, { gigId: id, from, status: "declined", actorName }, context);
      await refreshed(db, id, context);
    }),
  );
}

export async function noticeVenueYes(notices: readonly VenueYesNotice[], withdrawals: Withdrawals) {
  const context = reminderContext(now());
  for (const notice of notices) {
    // oxlint-disable-next-line no-await-in-loop -- one post per day, in day order
    await announceVenueYes(getDb(), notice, context);
  }
  await announceWithdrawals(getDb(), withdrawals, context);
}

export async function noticeWithdrawals(withdrawals: Withdrawals) {
  await announceWithdrawals(getDb(), withdrawals, reminderContext(now()));
}
