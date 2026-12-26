import type { GigStatus } from "#lib/enums.js";
import { tourIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import { dayText, now, toDay } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { canCancel, canChange, isClosed, lastDay, nextFollowUp, reopenedStatus } from "../status";
import { datedText } from "./dated";
import { keepingRoutesCurrent } from "./gigTour.service";

export type StatusChangeResult = "changed" | "notFound" | "notAllowed";

type StatusChange = {
  id: GigId;
  to: GigStatus;
  userId: UserId;
  reason: string;
  today: Temporal.PlainDate;
};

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
    change.to === "cancelled"
      ? canCancel({ status: gig.status, date: dayText(gig.date) }, dayText(change.today))
      : canChange(gig.status, change.to);
  if (!allowed) {
    return "notAllowed";
  }
  await keepingRoutesCurrent(
    tx,
    { id: change.id, tourIds: [tourIdSchema.nullable().parse(gig.tourId)] },
    () =>
      tx.orm.Gig.where({ id: change.id }).updateFirst({ status: change.to, ...closureOf(change) }),
  );
  return "changed";
}

export function changeStatus(db: Db, change: StatusChange): Promise<StatusChangeResult> {
  return transaction(db, (tx) => changeStatusIn(tx, change));
}

type ReopenedDates = {
  date: Temporal.PlainDate;
  openUntil: Temporal.PlainDate | null;
  answerBy: Temporal.PlainDate | null;
  followUpOn: Temporal.PlainDate | null;
};

const isBefore = (day: Temporal.PlainDate | null, today: Temporal.PlainDate) =>
  day !== null && Temporal.PlainDate.compare(day, today) < 0;

function freshDates(gig: ReopenedDates, today: Temporal.PlainDate) {
  const shift = {
    current: dayText(gig.followUpOn),
    today: dayText(today),
    gigDate: lastDay(datedText(gig)),
  };
  return {
    ...(isBefore(gig.answerBy, today) ? { answerBy: null } : {}),
    ...(shift.current !== null && isBefore(gig.followUpOn, today)
      ? { followUpOn: toDay(nextFollowUp({ ...shift, current: shift.current })) }
      : {}),
  };
}

export function reopenGig(
  db: Db,
  id: GigId,
  today: Temporal.PlainDate,
): Promise<StatusChangeResult> {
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
    const to = reopenedStatus({ ...gig, requestedAt: dayText(gig.requestedAt) });
    if (to === undefined) {
      return "notAllowed";
    }
    await keepingRoutesCurrent(
      tx,
      { id, tourIds: [tourIdSchema.nullable().parse(gig.tourId)] },
      () =>
        tx.orm.Gig.where({ id }).updateFirst({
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
