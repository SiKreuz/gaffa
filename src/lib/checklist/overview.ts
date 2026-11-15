import { getIntlayer } from "intlayer";

import type { GigStatus } from "#lib/enums.js";
import type { Locale } from "#lib/i18n/locale.js";

import { dueDate, urgency } from "./checklist";
import type { Urgency } from "./checklist";
import type { DueItem, DueTasks, GigTasks, OpenTask, TaskLevel } from "./checklist.types";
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

export function countsGig(status: GigStatus): boolean {
  return status === "confirmed";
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

function byDueDate(a: OpenTask, b: OpenTask): number {
  if (a.dueDate === b.dueDate) {
    return a.gig.date.localeCompare(b.gig.date);
  }
  if (a.dueDate === null || b.dueDate === null) {
    return a.dueDate === null ? 1 : -1;
  }
  return a.dueDate.localeCompare(b.dueDate);
}

function gigOpenTasks(gig: ChecklistGigOverview, today: string): OpenTask[] {
  return gig.items
    .filter((item) => !item.done)
    .map((item) => {
      const due = dueDate(gig.date, item.dueOffsetDays);
      return {
        ...item,
        ...rowDetails(item, gig.facts),
        dueDate: due,
        level: urgency(due, today) ?? "later",
        gig: { id: gig.id, title: gig.title, date: gig.date },
      };
    });
}

export function openTasks(gigs: readonly ChecklistGigOverview[], today: string): OpenTask[] {
  return gigs
    .filter((gig) => countsGig(gig.status))
    .flatMap((gig) => gigOpenTasks(gig, today))
    .toSorted(byDueDate);
}

export function withTicked(tasks: readonly OpenTask[], ticked: readonly OpenTask[]): OpenTask[] {
  const tickedIds = new Set(ticked.map((task) => task.id));
  return [...tasks.filter((task) => !tickedIds.has(task.id)), ...ticked].toSorted(byDueDate);
}

export function taskBuckets(tasks: readonly OpenTask[]): Record<TaskLevel, OpenTask[]> {
  return {
    overdue: tasks.filter((task) => task.level === "overdue"),
    soon: tasks.filter((task) => task.level === "soon"),
    later: tasks.filter((task) => task.level === "later"),
  };
}

export function tasksByGig(
  tasks: readonly OpenTask[],
): { gig: OpenTask["gig"]; tasks: OpenTask[] }[] {
  const groups = new Map<string, { gig: OpenTask["gig"]; tasks: OpenTask[] }>();
  for (const task of tasks) {
    const group = groups.get(task.gig.id) ?? { gig: task.gig, tasks: [] };
    group.tasks.push(task);
    groups.set(task.gig.id, group);
  }
  return [...groups.values()].toSorted((a, b) => a.gig.date.localeCompare(b.gig.date));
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
