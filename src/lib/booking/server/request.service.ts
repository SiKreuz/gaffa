import { closureOf } from "#lib/gig/server/gigStatus.service.js";
import type { StatusChangeResult } from "#lib/gig/server/gigStatus.service.js";
import { keepingRoutesCurrent } from "#lib/gig/server/gigTour.service.js";
import { canCloseRequest, keptFollowUp, lastDay, nextFollowUp } from "#lib/gig/status.js";
import { tourIdSchema } from "#lib/ids.js";
import type { FestivalId, GigId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { canFollowUp } from "../booking";
import type { CloseRequestInput } from "../booking.schema";

export function followedUp(db: Db, id: GigId, today: string): Promise<StatusChangeResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id })
      .select("status", "date", "openUntil", "followUpOn")
      .first();
    if (gig === null) {
      return "notFound";
    }
    if (!canFollowUp(gig, today)) {
      return "notAllowed";
    }
    const current = gig.followUpOn ?? "";
    const followUpOn = nextFollowUp({ current, today, gigDate: lastDay(gig) });
    await tx.orm.Gig.where({ id }).update({ followUpOn });
    return "changed";
  });
}

type FollowUpChange = { id: GigId; followUpOn: string; today: string };

export function setFollowUp(
  db: Db,
  { id, followUpOn, today }: FollowUpChange,
): Promise<StatusChangeResult | "pastDate" | "afterGig"> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("status", "date", "openUntil").first();
    if (gig === null) {
      return "notFound";
    }
    if (!canFollowUp(gig, today)) {
      return "notAllowed";
    }
    if (followUpOn < today) {
      return "pastDate";
    }
    if (followUpOn > lastDay(gig)) {
      return "afterGig";
    }
    await tx.orm.Gig.where({ id }).update({ followUpOn });
    return "changed";
  });
}

type RequestClosure = CloseRequestInput & { id: GigId; userId: UserId };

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
    await keepingRoutesCurrent(
      tx,
      { id, tourIds: [tourIdSchema.nullable().parse(gig.tourId)] },
      () =>
        tx.orm.Gig.where({ id }).update({ status: "declined", requestOutcome: outcome, ...closed }),
    );
    return "changed";
  });
}

export function markVenueTold(db: Db, id: GigId): Promise<boolean> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("venueToldAt").first();
    if (gig === null) {
      return false;
    }
    if (gig.venueToldAt === null) {
      await tx.orm.Gig.where({ id }).update({ venueToldAt: now() });
    }
    return true;
  });
}

type FestivalDays = { id: FestivalId; startDate: string; endDate: string };

export async function moveOpenRequests(tx: Tx, festival: FestivalDays): Promise<void> {
  const gigs = await tx.orm.Gig.where({ festivalId: festival.id })
    .select("id", "openUntil", "requestedAt", "followUpOn")
    .all();
  const bounds = { until: festival.endDate };
  for (const gig of gigs.filter(({ openUntil }) => openUntil !== null)) {
    const followUpOn = keptFollowUp(gig.followUpOn, { ...bounds, requestedAt: gig.requestedAt });
    // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
    await tx.orm.Gig.where({ id: gig.id }).update({
      date: festival.startDate,
      openUntil: festival.endDate,
      followUpOn,
    });
  }
}
