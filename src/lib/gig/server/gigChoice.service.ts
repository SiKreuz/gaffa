import { gigIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

import type { GigChoice } from "../gig.types";
import { toGigChoice } from "./gig.mapper";

function choiceQuery(db: Reader) {
  return db.orm.Gig.select("id", "title", "date")
    .include("venue", (venue) => venue.select("name", "city"))
    .orderBy((gig) => gig.date.desc())
    .orderBy((gig) => gig.title.asc());
}

export async function listGigChoices(db: Reader, soundEngineerId?: UserId): Promise<GigChoice[]> {
  const query = choiceQuery(db).where((gig) => gig.status.neq("requested"));
  const rows = await (
    soundEngineerId === undefined ? query : query.where({ soundEngineerId })
  ).all();
  return rows.map((row) => toGigChoice(row));
}

export async function gigChoices(db: Reader, ids: readonly GigId[]): Promise<GigChoice[]> {
  if (ids.length === 0) {
    return [];
  }
  const rows = await choiceQuery(db)
    .where((gig) => gig.id.in([...new Set(ids)]))
    .all();
  return rows.map((row) => toGigChoice(row));
}

export async function latestOpenGig(
  db: Reader,
  today: string,
  soundEngineerId?: UserId,
): Promise<GigId | null> {
  const query = db.orm.Gig.where({ status: "confirmed" })
    .where((gig) => gig.date.lte(today))
    .where((gig) => gig.settledAt.isNull())
    .select("id")
    .include("tour", (tour) => tour.select("settledAt"))
    .orderBy((gig) => gig.date.desc());
  const rows = await (
    soundEngineerId === undefined ? query : query.where({ soundEngineerId })
  ).all();
  const open = rows.find((row) => (row.tour?.settledAt ?? null) === null);
  return open === undefined ? null : gigIdSchema.parse(open.id);
}
