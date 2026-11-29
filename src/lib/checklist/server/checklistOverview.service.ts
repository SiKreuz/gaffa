import type { GigDetail } from "#lib/gig/gig.types.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

import { orderItems } from "../checklist";
import { dueSummarySchema, openTaskSchema } from "../checklist.types";
import type { ChecklistItem, DueSummary, GigTasks, OpenTask } from "../checklist.types";
import { checklistFacts, resolveChecklist } from "../checks";
import type { ChecklistGig } from "../checks";
import { dueSummary, gigTasks, openTasks } from "../overview";
import type { ChecklistGigOverview } from "../overview";
import { toChecklistItem } from "./checklist.mapper";

export type OverviewGig = {
  gig: ChecklistGig & Pick<GigDetail, "id" | "venue">;
  songCount: number;
};

async function listChecklists(db: Reader): Promise<Map<GigId, ChecklistItem[]>> {
  const rows = await db.orm.ChecklistItem.include("doneBy", (user) => user.select("name")).all();
  const byGig = new Map<GigId, ChecklistItem[]>();
  for (const row of orderItems(rows)) {
    const gigId = gigIdSchema.parse(row.gigId);
    byGig.set(gigId, [...(byGig.get(gigId) ?? []), toChecklistItem(row)]);
  }
  return byGig;
}

async function checklistGigs(
  db: Reader,
  gigs: readonly OverviewGig[],
): Promise<ChecklistGigOverview[]> {
  const checklists = await listChecklists(db);
  return gigs.map(({ gig, songCount }) => {
    const facts = checklistFacts(gig, songCount);
    const items = resolveChecklist(checklists.get(gig.id) ?? [], facts);
    const { title, date, status } = gig.basics;
    const city = gig.venue?.city ?? "";
    return { id: gig.id, title, date, city: city === "" ? null : city, status, facts, items };
  });
}

export async function taskOverview(
  db: Reader,
  gigs: readonly OverviewGig[],
  today: string,
): Promise<{ tasks: Map<GigId, GigTasks | null>; due: DueSummary }> {
  const checklists = await checklistGigs(db, gigs);
  return {
    tasks: new Map(checklists.map((gig) => [gig.id, gigTasks(gig, today)])),
    due: dueSummarySchema.parse(dueSummary(openTasks(checklists, today))),
  };
}

export async function openTaskList(
  db: Reader,
  gigs: readonly OverviewGig[],
  today: string,
): Promise<OpenTask[]> {
  return openTasks(await checklistGigs(db, gigs), today).map((task) => openTaskSchema.parse(task));
}

export async function countOverdueTasks(
  db: Reader,
  gigs: readonly OverviewGig[],
  today: string,
): Promise<number> {
  return dueSummary(openTasks(await checklistGigs(db, gigs), today)).overdue;
}
