import type { GigDetail } from "#lib/gig/gig.types.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Reader } from "#lib/server/db.js";

import { orderItems } from "../checklist";
import { openTaskSchema } from "../checklist.types";
import type { ChecklistItem, GigTasks, OpenTask } from "../checklist.types";
import { checklistFacts, resolveChecklist } from "../checks";
import type { ChecklistGig } from "../checks";
import { gigTasks, openTasks, overdueTaskCount } from "../overview";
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
  today: Temporal.PlainDate,
): Promise<Map<GigId, GigTasks | null>> {
  const checklists = await checklistGigs(db, gigs);
  return new Map(checklists.map((gig) => [gig.id, gigTasks(gig, dayText(today))]));
}

export async function openTaskList(
  db: Reader,
  gigs: readonly OverviewGig[],
  today: Temporal.PlainDate,
): Promise<OpenTask[]> {
  return openTasks(await checklistGigs(db, gigs), dayText(today)).map((task) =>
    openTaskSchema.parse(task),
  );
}

export async function countOverdueTasks(
  db: Reader,
  gigs: readonly OverviewGig[],
  today: Temporal.PlainDate,
): Promise<number> {
  return overdueTaskCount(openTasks(await checklistGigs(db, gigs), dayText(today)));
}
