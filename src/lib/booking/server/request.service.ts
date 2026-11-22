import { closureOf } from "#lib/gig/server/gigStatus.service.js";
import type { StatusChangeResult } from "#lib/gig/server/gigStatus.service.js";
import { keepingRoutesCurrent } from "#lib/gig/server/gigTour.service.js";
import { canCloseRequest, nextFollowUp } from "#lib/gig/status.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";

import { canFollowUp } from "../booking";
import type { CloseRequestInput } from "../booking.schema";

export function followedUp(db: Db, id: string, today: string): Promise<StatusChangeResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("status", "date", "followUpOn").first();
    if (gig === null) {
      return "notFound";
    }
    if (!canFollowUp(gig, today)) {
      return "notAllowed";
    }
    const current = gig.followUpOn ?? "";
    const followUpOn = nextFollowUp({ current, today, gigDate: gig.date });
    await tx.orm.Gig.where({ id }).update({ followUpOn });
    return "changed";
  });
}

type RequestClosure = CloseRequestInput & { id: string; userId: string };

export function closeRequest(db: Db, closure: RequestClosure): Promise<StatusChangeResult> {
  const { id, outcome, note, userId } = closure;
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("status", "requestedAt", "tourId").first();
    if (gig === null) {
      return "notFound";
    }
    if (!canCloseRequest(gig)) {
      return "notAllowed";
    }
    const closed = closureOf({ to: "declined", userId, reason: note });
    await keepingRoutesCurrent(tx, { id, tourIds: [gig.tourId] }, () =>
      tx.orm.Gig.where({ id }).update({ status: "declined", requestOutcome: outcome, ...closed }),
    );
    return "changed";
  });
}

export function markVenueTold(db: Db, id: string): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("venueToldAt").first();
    if (gig === null) {
      return false;
    }
    if (gig.venueToldAt === null) {
      await tx.orm.Gig.where({ id }).update({ venueToldAt: new Date() });
    }
    return true;
  });
}
