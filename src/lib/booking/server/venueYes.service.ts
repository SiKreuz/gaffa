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
import { overlaps } from "../options";
import { acceptDays, daysFit } from "./festivalYes.service";

type Withdrawn = { id: string; from: GigStatus };

export type VenueYesResult = {
  result: StatusChangeResult;
  withdrawn: Withdrawn[];
  accepted: string[];
};

type Withdrawal = {
  keep: string;
  date: string;
  festivalId?: string | null;
  ids: readonly string[];
  userId: string;
};

const openStatuses = ["requested", "pending"] as const satisfies GigStatus[];

async function withdrawOthers(tx: Tx, { keep, date, festivalId, ids, userId }: Withdrawal) {
  const others = ids.filter((id) => id !== keep);
  if (others.length === 0) {
    return [];
  }
  const candidates = await tx.orm.Gig.where((gig) => gig.id.in(others))
    .where((gig) => gig.status.in([...openStatuses]))
    .select("id", "status", "tourId", "date", "openUntil", "festivalId")
    .all();
  const sameFestival = (gig: { festivalId: string | null }) =>
    festivalId !== undefined && festivalId !== null && gig.festivalId === festivalId;
  const gigs = candidates.filter((gig) => overlaps(gig, { date }) || sameFestival(gig));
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

type VenueYes = Omit<VenueYesInput, "days"> & {
  days?: readonly string[];
  id: string;
  userId: string;
  today: string;
};

const refused = (result: StatusChangeResult): VenueYesResult => ({
  result,
  withdrawn: [],
  accepted: [],
});

export async function venueYes(db: Db, change: VenueYes): Promise<VenueYesResult> {
  const { id, next, days = [], withdraw, userId, today } = change;
  const { answerDays } = await getSettings(db);
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id })
      .select("status", "date", "openUntil", "tourId")
      .first();
    if (gig === null) {
      return refused("notFound");
    }
    const chosen = gig.openUntil === null ? [gig.date] : days.toSorted();
    if (!venueMaySayYes(gig, today) || !daysFit(gig, chosen, today)) {
      return refused("notAllowed");
    }
    const accept = (date: string) =>
      next === "confirm"
        ? { status: "confirmed" as const, venueAcceptedAt: new Date() }
        : {
            status: "pending" as const,
            answerBy: defaultAnswerBy(today, date, answerDays),
            venueAcceptedAt: new Date(),
          };
    const accepted = await acceptDays(tx, { id, tourId: gig.tourId, days: chosen, accept });
    const withdrawn = [];
    for (const [index, date] of chosen.entries()) {
      const keep = accepted[index] ?? id;
      // oxlint-disable-next-line no-await-in-loop -- writes on one transaction connection run in order
      withdrawn.push(...(await withdrawOthers(tx, { keep, date, ids: withdraw, userId })));
    }
    return { result: "changed", withdrawn, accepted };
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
    const gig = await tx.orm.Gig.where({ id }).select("date", "festivalId").first();
    if (result !== "changed" || gig === null) {
      return refused(result);
    }
    const withdrawal = { keep: id, ...gig, ids: withdraw, userId };
    return { result, withdrawn: await withdrawOthers(tx, withdrawal), accepted: [id] };
  });
}
