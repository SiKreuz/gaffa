import { suggestedScopeSchema } from "#lib/finance/finance.types.js";
import type { SuggestedScope } from "#lib/finance/finance.types.js";
import { suggestedScope } from "#lib/finance/suggestedScope.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import type { GigId, TourId, UserId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";

import type { GigChoice } from "../gig.types";
import { toGigChoice } from "./gig.mapper";
import { mixedGigs } from "./mixedGigs";

function choiceQuery(gigs: ReturnType<typeof mixedGigs>) {
  return gigs
    .select("id", "title", "date")
    .include("venue", (venue) => venue.select("name", "city"))
    .orderBy((gig) => gig.date.desc())
    .orderBy((gig) => gig.title.asc());
}

export async function listGigChoices(db: Reader, soundEngineerId?: UserId): Promise<GigChoice[]> {
  const gigs =
    soundEngineerId === undefined
      ? db.orm.Gig.where((gig) => gig.status.neq("requested"))
      : mixedGigs(db, soundEngineerId);
  const rows = await choiceQuery(gigs).all();
  return rows.map((row) => toGigChoice(row));
}

export async function gigChoices(db: Reader, ids: readonly GigId[]): Promise<GigChoice[]> {
  if (ids.length === 0) {
    return [];
  }
  const rows = await choiceQuery(db.orm.Gig.where((gig) => gig.id.in([...new Set(ids)]))).all();
  return rows.map((row) => toGigChoice(row));
}

export async function toursOfGigs(db: Reader, ids: readonly GigId[]): Promise<Map<GigId, TourId>> {
  const rows = await db.orm.Gig.select("id", "tourId")
    .where((gig) => gig.id.in([...new Set(ids)]))
    .all();
  return new Map(
    rows.flatMap((row) =>
      row.tourId === null ? [] : [[gigIdSchema.parse(row.id), tourIdSchema.parse(row.tourId)]],
    ),
  );
}

export async function suggestedEntryScope(
  db: Reader,
  today: Temporal.PlainDate,
  soundEngineerId?: UserId,
): Promise<SuggestedScope | null> {
  const rows = await db.orm.Gig.where({ status: "confirmed" })
    .where((gig) => gig.settledAt.isNull())
    .select("id", "date", "tourId")
    .include("engineers", (engineer) => engineer.select("userId"))
    .include("tour", (tour) => tour.select("settledAt"))
    .all();
  const open = rows
    .filter((row) => (row.tour?.settledAt ?? null) === null)
    .map((row) => ({
      id: gigIdSchema.parse(row.id),
      date: dayText(row.date),
      tourId: row.tourId === null ? null : tourIdSchema.parse(row.tourId),
      mine:
        soundEngineerId === undefined ||
        row.engineers.some((engineer) => engineer.userId === soundEngineerId),
    }));
  return suggestedScopeSchema.nullable().parse(suggestedScope(open, dayText(today)));
}
