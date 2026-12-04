import type { GigStatus } from "#lib/enums.js";
import { tourIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { canCancel, canChange, isClosed, lastDay, nextFollowUp, reopenedStatus } from "../status";
import { keepingRoutesCurrent } from "./gigTour.service";

export type StatusChangeResult = "changed" | "notFound" | "notAllowed";

type StatusChange = { id: GigId; to: GigStatus; userId: UserId; reason: string; today: string };

export function closureOf({ to, userId, reason }: Omit<StatusChange, "id" | "today">) {
  if (!isClosed(to)) {
    return { closedAt: null, closedById: null, closeReason: null };
  }
  return { closedAt: now(), closedById: userId, closeReason: reason === "" ? null : reason };
}

export async function gigStatusOf(db: Reader, id: GigId): Promise<GigStatus | undefined> {
  const gig = await db.orm.Gig.where({ id }).select("status").first();
  return gig?.status;
}

export async function changeStatusIn(tx: Tx, change: StatusChange): Promise<StatusChangeResult> {
  const gig = await tx.orm.Gig.where({ id: change.id }).select("status", "date", "tourId").first();
  if (gig === null) {
    return "notFound";
  }
  const allowed =
    change.to === "cancelled" ? canCancel(gig, change.today) : canChange(gig.status, change.to);
  if (!allowed) {
    return "notAllowed";
  }
  await keepingRoutesCurrent(
    tx,
    { id: change.id, tourIds: [tourIdSchema.nullable().parse(gig.tourId)] },
    () => tx.orm.Gig.where({ id: change.id }).update({ status: change.to, ...closureOf(change) }),
  );
  return "changed";
}

export function changeStatus(db: Db, change: StatusChange): Promise<StatusChangeResult> {
  return transaction(db, (tx) => changeStatusIn(tx, change));
}

type ReopenedDates = {
  date: string;
  openUntil: string | null;
  answerBy: string | null;
  followUpOn: string | null;
};

function freshDates(gig: ReopenedDates, today: string) {
  const { answerBy, followUpOn } = gig;
  return {
    ...(answerBy !== null && answerBy < today ? { answerBy: null } : {}),
    ...(followUpOn !== null && followUpOn < today
      ? { followUpOn: nextFollowUp({ current: followUpOn, today, gigDate: lastDay(gig) }) }
      : {}),
  };
}

export function reopenGig(db: Db, id: GigId, today: string): Promise<StatusChangeResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id })
      .select(
        "status",
        "date",
        "openUntil",
        "answerBy",
        "requestedAt",
        "venueAcceptedAt",
        "followUpOn",
        "tourId",
      )
      .first();
    if (gig === null) {
      return "notFound";
    }
    const to = reopenedStatus(gig);
    if (to === undefined) {
      return "notAllowed";
    }
    await keepingRoutesCurrent(
      tx,
      { id, tourIds: [tourIdSchema.nullable().parse(gig.tourId)] },
      () =>
        tx.orm.Gig.where({ id }).update({
          status: to,
          closedAt: null,
          closedById: null,
          closeReason: null,
          answerReminderSentAt: null,
          requestOutcome: null,
          venueToldAt: null,
          ...freshDates(gig, today),
        }),
    );
    return "changed";
  });
}
