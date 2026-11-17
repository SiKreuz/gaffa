import type { GigStatus } from "#lib/enums.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import { canCancel, canChange, isClosed, reopenedStatus } from "../status";
import { keepingRoutesCurrent } from "./gigTour.service";

export type StatusChangeResult = "changed" | "notFound" | "notAllowed";

type StatusChange = { id: string; to: GigStatus; userId: string; reason: string; today: string };

function closureOf({ to, userId, reason }: Omit<StatusChange, "id" | "today">) {
  if (!isClosed(to)) {
    return { closedAt: null, closedById: null, closeReason: null };
  }
  return { closedAt: new Date(), closedById: userId, closeReason: reason === "" ? null : reason };
}

export function changeStatus(db: Db, change: StatusChange): Promise<StatusChangeResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: change.id })
      .select("status", "date", "tourId")
      .first();
    if (gig === null) {
      return "notFound";
    }
    const allowed =
      change.to === "cancelled" ? canCancel(gig, change.today) : canChange(gig.status, change.to);
    if (!allowed) {
      return "notAllowed";
    }
    await keepingRoutesCurrent(tx, { id: change.id, tourIds: [gig.tourId] }, () =>
      tx.orm.Gig.where({ id: change.id }).update({ status: change.to, ...closureOf(change) }),
    );
    return "changed";
  });
}

export function reopenGig(db: Db, id: string, today: string): Promise<StatusChangeResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("status", "answerBy", "tourId").first();
    if (gig === null) {
      return "notFound";
    }
    const to = reopenedStatus(gig.status);
    if (to === undefined) {
      return "notAllowed";
    }
    const passed = gig.answerBy !== null && gig.answerBy < today;
    await keepingRoutesCurrent(tx, { id, tourIds: [gig.tourId] }, () =>
      tx.orm.Gig.where({ id }).update({
        status: to,
        closedAt: null,
        closedById: null,
        closeReason: null,
        answerReminderSentAt: null,
        ...(passed ? { answerBy: null } : {}),
      }),
    );
    return "changed";
  });
}
