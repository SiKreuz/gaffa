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
