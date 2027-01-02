import type { GigDetail } from "#lib/gig/gig.types.js";
import { formerPlayers } from "#lib/gig/server/rsvp.service.js";
import { isClosed, lastDay } from "#lib/gig/status.js";
import type { UserId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import type { Settings } from "#lib/settings/settings.types.js";
import type { Tour } from "#lib/tour/tour.types.js";

import { previewSplit, settledSplit } from "../crewSettlement";
import { crewSettlementSchema } from "../crewSettlement.types";
import type { CrewSettlement } from "../crewSettlement.types";
import { agreedShare, expectedPay } from "../expectedPay";
import { expectedFor, settlementComparison, settlementPlan } from "../finance";
import type { Settlement } from "../finance.types";
import { playedGig, ruleOf } from "../split";
import type { PlayedGig } from "../split";
import { tourComparison, tourOver } from "../tourBooks";
import { listGigEntries } from "./ledgerList.service";
import { getSettlement } from "./settle.service";
import { getTourBooks } from "./tourBooks.service";

type CrewPage = { gig: GigDetail; settings: Settings; members: readonly { id: UserId }[] };

type Books = { gigs: PlayedGig[]; settlement: Settlement | null };

type TourPart = Books & { tour: NonNullable<CrewSettlement["tour"]>; over: boolean };

async function booksOfGig(db: Db, { gig, members }: CrewPage): Promise<Books> {
  const [former, settlement] = await Promise.all([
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

function expectedShare(
  { gig, settings, members }: CrewPage,
  userId: UserId,
): CrewSettlement["expected"] {
  const agreed = agreedShare(gig, userId);
  return agreed === null
    ? { amount: expectedPay(gig, { engineerId: userId, members, settings }), agreed: false }
    : { amount: agreed, agreed: true };
}

export async function getCrewSettlement(
  db: Db,
  crewPage: CrewPage,
  userId: UserId,
  day: Temporal.PlainDate,
): Promise<CrewSettlement> {
  const { gig, settings } = crewPage;
  const today = dayText(day);
  const entries = await listGigEntries(db, gig.id);
  const onTour = gig.tourLeg && (await booksOfTour(db, gig.tourLeg.tour, today));
  const { gigs, settlement } = onTour ?? (await booksOfGig(db, crewPage));
  const plan = settlementPlan(expectedFor(gig, settings), onTour !== null);
  const comparison = settlementComparison(plan, entries);
  const pool = { profit: (onTour?.tour ?? comparison).result.actual, gigs };
  const confirmed = gig.basics.status === "confirmed";
  const closed = isClosed(gig.basics.status);
  const passed = lastDay(gig.basics) < today;
  const over = settlement !== null || (onTour ? onTour.over && (closed || passed) : passed);
  const played = over && (onTour !== null || confirmed);
  const preview = played ? previewSplit(pool, ruleOf(settings), userId) : null;
  const split = settlement ? settledSplit(settlement, pool, userId) : preview;
  const awaited = confirmed || !(closed || passed);
  return crewSettlementSchema.parse({
    booked: entries.length > 0,
    over,
    comparison,
    tour: onTour?.tour ?? null,
    split,
    expected: split === null && awaited ? expectedShare(crewPage, userId) : null,
  });
}
