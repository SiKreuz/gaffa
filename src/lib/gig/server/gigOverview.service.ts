import type { DueTasks } from "#lib/checklist/checklist.types.js";
import {
  countOverdueTasks,
  taskOverview,
} from "#lib/checklist/server/checklistOverview.service.js";
import { answerOf } from "#lib/rsvp/roster.js";
import type { Reader } from "#lib/server/db.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import { byDateAndTitle, gigFigures } from "../gig";
import type { GigSummary } from "../gig.types";
import { toGigSummary } from "./gig.mapper";
import { withDetail } from "./gig.service";
import { toGigDetail } from "./gigDetail.mapper";

async function overviewRows(db: Reader) {
  const rows = await withDetail(db)
    .include("setlist", (entry) => entry.select("id"))
    .all();
  return rows.map((row) => ({ row, gig: toGigDetail(row), songCount: row.setlist.length }));
}

export async function listGigs(
  db: Reader,
  settings: TravelSettings,
  userId: string,
): Promise<GigSummary[]> {
  const gigs = await overviewRows(db);
  return gigs
    .map(({ row, gig }) =>
      toGigSummary(row, gigFigures(gig, settings), answerOf(gig.rsvps, userId)),
    )
    .toSorted(byDateAndTitle);
}

export async function listGigsWithTasks(
  db: Reader,
  settings: TravelSettings,
  userId: string,
  today: string,
): Promise<{ gigs: GigSummary[]; due: DueTasks }> {
  const gigs = await overviewRows(db);
  const { tasks, due } = await taskOverview(db, gigs, today);
  const summaries = gigs.map(({ row, gig }) =>
    toGigSummary(
      row,
      gigFigures(gig, settings),
      answerOf(gig.rsvps, userId),
      tasks.get(gig.id) ?? null,
    ),
  );
  return { gigs: summaries.toSorted(byDateAndTitle), due };
}

export async function countOverdueGigTasks(db: Reader, today: string): Promise<number> {
  return countOverdueTasks(db, await overviewRows(db), today);
}
