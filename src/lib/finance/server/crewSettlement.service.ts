import type { GigDetail } from "#lib/gig/gig.types.js";
import { getGig } from "#lib/gig/server/gig.service.js";
import { formerPlayers } from "#lib/gig/server/rsvp.service.js";
import { isClosed, lastDay } from "#lib/gig/status.js";
import type { GigId, UserId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import type { Tour } from "#lib/tour/tour.types.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { previewSplit, settledSplit } from "../crewSettlement";
import { crewSettlementSchema } from "../crewSettlement.types";
import type { CrewSettlement } from "../crewSettlement.types";
import { expectedFor, settlementComparison, settlementPlan } from "../finance";
import type { Settlement } from "../finance.types";
import { playedGig, ruleOf } from "../split";
import type { PlayedGig } from "../split";
import { tourComparison, tourOver } from "../tourBooks";
import { listGigEntries } from "./ledgerList.service";
import { getSettlement } from "./settle.service";
import { getTourBooks } from "./tourBooks.service";

type Books = { gigs: PlayedGig[]; settlement: Settlement | null };

type TourPart = Books & { tour: NonNullable<CrewSettlement["tour"]>; over: boolean };

async function booksOfGig(db: Db, gig: GigDetail): Promise<Books> {
  const [members, former, settlement] = await Promise.all([
    listMembers(db),
    formerPlayers(db, [gig.id]),
    getSettlement(db, { gigId: gig.id }),
  ]);
  return { gigs: [playedGig(gig, members, true, former.get(gig.id) ?? [])], settlement };
}

async function booksOfTour(db: Db, { id, name }: Tour, today: string): Promise<TourPart> {
  const books = await getTourBooks(db, id);
  const { expected, totals, difference, unbooked } = tourComparison(
    books,
    books.settlement !== null,
  );
  const result = { expected, actual: totals.result, difference };
  return {
    tour: { name, result, gigs: books.gigs.length, unbooked: unbooked.length },
    gigs: books.gigs.filter((gig) => gig.confirmed),
    settlement: books.settlement,
    over: tourOver(books, today),
  };
}

export async function getCrewSettlement(
  db: Db,
  gigId: GigId,
  userId: UserId,
  day: Temporal.PlainDate,
): Promise<CrewSettlement | undefined> {
  const gig = await getGig(db, gigId);
  if (gig === undefined) {
    return undefined;
  }
  const today = dayText(day);
  const [settings, entries] = await Promise.all([getSettings(db), listGigEntries(db, gigId)]);
  const onTour = gig.tourLeg && (await booksOfTour(db, gig.tourLeg.tour, today));
  const { gigs, settlement } = onTour ?? (await booksOfGig(db, gig));
  const plan = settlementPlan(expectedFor(gig, settings), onTour !== null);
  const comparison = settlementComparison(plan, entries);
  const pool = { profit: (onTour?.tour ?? comparison).result.actual, gigs };
  const closed = isClosed(gig.basics.status);
  const passed = lastDay(gig.basics) < today;
  const over = settlement !== null || (onTour ? onTour.over && (closed || passed) : passed);
  const played = over && (onTour !== null || gig.basics.status === "confirmed");
  const preview = played ? previewSplit(pool, ruleOf(settings), userId) : null;
  return crewSettlementSchema.parse({
    booked: entries.length > 0,
    over,
    comparison,
    tour: onTour?.tour ?? null,
    split: settlement ? settledSplit(settlement, pool, userId) : preview,
  });
}
