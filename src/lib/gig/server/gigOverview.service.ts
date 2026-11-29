import type { DueSummary, OpenTask } from "#lib/checklist/checklist.types.js";
import {
  countOverdueTasks,
  openTaskList,
  taskOverview,
} from "#lib/checklist/server/checklistOverview.service.js";
import type { UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";
import type { TravelSettings } from "#lib/travel/travel.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { byDateAndTitle, gigFigures } from "../gig";
import type { GigSummary } from "../gig.types";
import { summaryAnswers, toGigSummary } from "./gig.mapper";
import { withDetail } from "./gig.service";
import { toGigDetail } from "./gigDetail.mapper";

export async function overviewRows(db: Reader) {
  const rows = await withDetail(db)
    .include("setlist", (entry) => entry.select("songId"))
    .all();
  return rows.map((row) => ({
    row,
    gig: toGigDetail(row),
    songCount: row.setlist.filter((entry) => entry.songId !== null).length,
  }));
}

export async function listGigs(
  db: Reader,
  settings: TravelSettings,
  userId: UserId,
): Promise<GigSummary[]> {
  const [gigs, members] = await Promise.all([overviewRows(db), listMembers(db)]);
  return gigs
    .map(({ row, gig }) =>
      toGigSummary(
        row,
        gigFigures(gig, settings),
        summaryAnswers(gig.rsvps, userId, members.length),
      ),
    )
    .toSorted(byDateAndTitle);
}

export async function listGigsWithTasks(
  db: Reader,
  settings: TravelSettings,
  userId: UserId,
  today: string,
): Promise<{ gigs: GigSummary[]; due: DueSummary }> {
  const [gigs, members] = await Promise.all([overviewRows(db), listMembers(db)]);
  const { tasks, due } = await taskOverview(db, gigs, today);
  const summaries = gigs.map(({ row, gig }) =>
    toGigSummary(
      row,
      gigFigures(gig, settings),
      summaryAnswers(gig.rsvps, userId, members.length),
      tasks.get(gig.id) ?? null,
    ),
  );
  return { gigs: summaries.toSorted(byDateAndTitle), due };
}

export async function listOpenTasks(db: Reader, today: string): Promise<OpenTask[]> {
  return openTaskList(db, await overviewRows(db), today);
}

export async function countOverdueGigTasks(db: Reader, today: string): Promise<number> {
  return countOverdueTasks(db, await overviewRows(db), today);
}
