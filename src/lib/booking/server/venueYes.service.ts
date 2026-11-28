import type { GigStatus } from "#lib/enums.js";
import { defaultAnswerBy } from "#lib/gig/gig.js";
import { changeStatusIn, closureOf } from "#lib/gig/server/gigStatus.service.js";
import type { StatusChangeResult } from "#lib/gig/server/gigStatus.service.js";
import { keepingRoutesCurrent } from "#lib/gig/server/gigTour.service.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import { venueMaySayYes } from "../booking";
import type { VenueYesInput } from "../booking.schema";

type Withdrawn = { id: string; from: GigStatus };

export type VenueYesResult = { result: StatusChangeResult; withdrawn: Withdrawn[] };

type Withdrawal = { keep: string; date: string; ids: readonly string[]; userId: string };

const openStatuses = ["requested", "pending"] as const satisfies GigStatus[];

async function withdrawOthers(tx: Tx, { keep, date, ids, userId }: Withdrawal) {
  const others = ids.filter((id) => id !== keep);
  if (others.length === 0) {
    return [];
  }
  const gigs = await tx.orm.Gig.where((gig) => gig.id.in(others))
    .where((gig) => gig.status.in([...openStatuses]))
    .where({ date })
    .select("id", "status", "tourId")
    .all();
  if (gigs.length > 0) {
    const closed = closureOf({ to: "declined", userId, reason: "" });
    const tourIds = gigs.map((gig) => gig.tourId);
    await keepingRoutesCurrent(tx, { id: keep, tourIds }, async () => {
      await tx.orm.Gig.where((gig) => gig.id.in(gigs.map(({ id }) => id))).updateAll({
        status: "declined",
        requestOutcome: "withdrawn",
        ...closed,
      });
    });
  }
  return gigs.map(({ id, status }) => ({ id, from: status }));
}

type VenueYes = VenueYesInput & { id: string; userId: string; today: string };

const refused = (result: StatusChangeResult): VenueYesResult => ({ result, withdrawn: [] });

export async function venueYes(db: Db, change: VenueYes): Promise<VenueYesResult> {
  const { id, next, withdraw, userId, today } = change;
  const { answerDays } = await getSettings(db);
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id })
      .select("status", "date", "openUntil", "tourId")
      .first();
    if (gig === null) {
      return refused("notFound");
    }
    if (!venueMaySayYes(gig, today)) {
      return refused("notAllowed");
    }
    const accepted =
      next === "confirm"
        ? { status: "confirmed" as const }
        : { status: "pending" as const, answerBy: defaultAnswerBy(today, gig.date, answerDays) };
    await keepingRoutesCurrent(tx, { id, tourIds: [gig.tourId] }, () =>
      tx.orm.Gig.where({ id }).update({ ...accepted, venueAcceptedAt: new Date() }),
    );
    const withdrawal = { keep: id, date: gig.date, ids: withdraw, userId };
    return { result: "changed", withdrawn: await withdrawOthers(tx, withdrawal) };
  });
}

type OfferConfirmation = {
  id: string;
  withdraw: readonly string[];
  userId: string;
  reason: string;
  today: string;
};

export function confirmOffer(db: Db, confirmation: OfferConfirmation): Promise<VenueYesResult> {
  const { id, withdraw, userId, reason, today } = confirmation;
  return transaction(db, async (tx) => {
    const result = await changeStatusIn(tx, { id, to: "confirmed", userId, reason, today });
    const gig = await tx.orm.Gig.where({ id }).select("date").first();
    if (result !== "changed" || gig === null) {
      return refused(result);
    }
    const withdrawal = { keep: id, date: gig.date, ids: withdraw, userId };
    return { result, withdrawn: await withdrawOthers(tx, withdrawal) };
  });
}
