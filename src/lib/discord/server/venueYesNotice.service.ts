import type { GigStatus } from "#lib/enums.js";
import { getDb } from "#lib/server/context.js";
import type { Db } from "#lib/server/db.js";

import type { ReminderContext } from "./reminder.service";
import { announceRequest, refreshRequestMessage } from "./request.service";
import { reminderContext } from "./schedule";
import { announceStatus } from "./statusNotice.service";

type VenueYesNotice = { gigId: string; next: "confirm" | "offer"; actorName: string };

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

type Withdrawals = { withdrawn: readonly { id: string; from: GigStatus }[]; actorName: string };

async function refreshed(db: Db, id: string, context: ReminderContext): Promise<void> {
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

export async function noticeVenueYes(notice: VenueYesNotice, withdrawals: Withdrawals) {
  const context = reminderContext(new Date());
  await Promise.all([
    announceVenueYes(getDb(), notice, context),
    announceWithdrawals(getDb(), withdrawals, context),
  ]);
}

export async function noticeWithdrawals(withdrawals: Withdrawals) {
  await announceWithdrawals(getDb(), withdrawals, reminderContext(new Date()));
}
