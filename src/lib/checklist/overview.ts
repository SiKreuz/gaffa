import { getIntlayer } from "intlayer";

import type { GigStatus } from "#lib/enums.js";
import type { Locale } from "#lib/i18n/locale.js";

import { dueDate, urgency } from "./checklist";
import type { Urgency } from "./checklist";
import type { DueItem, DueTasks, GigTasks } from "./checklist.types";
import { nextOpen, progress, rowDetails } from "./checks";
import type { ChecklistFacts, ResolvedChecklistItem } from "./checks";

export type ChecklistGigOverview = {
  id: string;
  title: string;
  date: string;
  status: GigStatus;
  facts: ChecklistFacts;
  items: ResolvedChecklistItem[];
};

const countedStatuses = new Set<GigStatus>(["option", "confirmed", "contracted", "played"]);

export function countsGig(status: GigStatus): boolean {
  return countedStatuses.has(status);
}

function urgencies(gig: Pick<ChecklistGigOverview, "date" | "items">, today: string) {
  return gig.items
    .filter((item) => !item.done)
    .map((item) => urgency(dueDate(gig.date, item.dueOffsetDays), today));
}

function worstLevel(levels: readonly (Urgency | null)[]): GigTasks["level"] {
  if (levels.includes("overdue")) {
    return "overdue";
  }
  return levels.includes("soon") ? "soon" : null;
}

export function gigTasks(
  gig: Pick<ChecklistGigOverview, "date" | "status" | "items">,
  today: string,
): GigTasks | null {
  if (!countsGig(gig.status)) {
    return null;
  }
  const levels = urgencies(gig, today);
  const next = nextOpen(gig.items);
  const nextDue = next ? dueDate(gig.date, next.dueOffsetDays) : null;
  const { done, total } = progress(gig.items);
  return {
    open: total - done,
    done,
    total,
    level: worstLevel(levels),
    next: next !== undefined && nextDue !== null ? { label: next.label, dueDate: nextDue } : null,
  };
}

export function tasksLabel(tasks: GigTasks | null, locale: Locale): string {
  if (tasks === null) {
    return "–";
  }
  const texts = getIntlayer("checklist", locale).tasks;
  return tasks.open === 0 ? texts.done : texts.open({ count: tasks.open });
}

function dueItems(gig: ChecklistGigOverview, today: string): DueItem[] {
  return gig.items
    .filter((item) => !item.done)
    .flatMap((item) => {
      const due = dueDate(gig.date, item.dueOffsetDays);
      const level = urgency(due, today);
      if (due === null || level === null || level === "later") {
        return [];
      }
      return [{ ...item, dueDate: due, ...rowDetails(item, gig.facts) }];
    })
    .toSorted((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function dueTasks(gigs: readonly ChecklistGigOverview[], today: string): DueTasks {
  const counted = gigs
    .filter((gig) => countsGig(gig.status))
    .toSorted((a, b) => a.date.localeCompare(b.date));
  const levels = counted.flatMap((gig) => urgencies(gig, today));
  return {
    overdue: levels.filter((level) => level === "overdue").length,
    soon: levels.filter((level) => level === "soon").length,
    later: levels.filter((level) => level === "later").length,
    groups: counted
      .map((gig) => ({
        gigId: gig.id,
        title: gig.title,
        date: gig.date,
        items: dueItems(gig, today),
      }))
      .filter((group) => group.items.length > 0),
  };
}
