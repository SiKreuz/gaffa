import { getIntlayer } from "intlayer";

import type { BookingTask } from "#lib/booking/booking.types.js";
import type { GigStatus } from "#lib/enums.js";
import type { FinanceTask } from "#lib/finance/finance.types.js";
import type { Locale } from "#lib/i18n/locale.js";
import type { GigId } from "#lib/ids.js";

import { dueDate, urgency } from "./checklist";
import type { Urgency } from "./checklist";
import type { DueSummary, GigTasks, OpenTask, TaskLevel } from "./checklist.types";
import { nextOpen, progress, rowDetails } from "./checks";
import type { ChecklistFacts, ResolvedChecklistItem } from "./checks";

export type ChecklistGigOverview = {
  id: GigId;
  title: string;
  date: string;
  city: string | null;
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

export function overdueCount(
  gig: Pick<ChecklistGigOverview, "date" | "status" | "items">,
  today: string,
): number {
  if (!countsGig(gig.status)) {
    return 0;
  }
  return urgencies(gig, today).filter((level) => level === "overdue").length;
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

type TaskGig = OpenTask["gig"];

type SortedTask = { dueDate: string | null; gig: TaskGig | null };

function byDueDate(a: SortedTask, b: SortedTask): number {
  if (a.dueDate === b.dueDate) {
    return (a.gig?.date ?? "").localeCompare(b.gig?.date ?? "");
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
        gig: { id: gig.id, title: gig.title, date: gig.date, city: gig.city },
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

export type Task = OpenTask | BookingTask | FinanceTask;

export function isBookingTask(task: Task): task is BookingTask {
  return task.kind === "followUp" || task.kind === "tellVenue";
}

export function isFinanceTask(task: Task): task is FinanceTask {
  return task.kind === "settleGig" || task.kind === "settleTour" || task.kind === "payouts";
}

export function mergedTasks(
  tasks: readonly OpenTask[],
  booking: readonly BookingTask[],
  finance: readonly FinanceTask[] = [],
): Task[] {
  return [...tasks, ...booking, ...finance].toSorted(byDueDate);
}

export function taskBuckets<T extends Pick<Task, "level">>(
  tasks: readonly T[],
): Record<TaskLevel, T[]> {
  return {
    overdue: tasks.filter((task) => task.level === "overdue"),
    soon: tasks.filter((task) => task.level === "soon"),
    later: tasks.filter((task) => task.level === "later"),
  };
}

export function tasksByGig<T extends { gig: TaskGig | null }>(
  tasks: readonly T[],
): { gig: TaskGig; tasks: T[] }[] {
  const groups = new Map<GigId, { gig: TaskGig; tasks: T[] }>();
  for (const task of tasks) {
    const { gig } = task;
    if (gig !== null) {
      const group = groups.get(gig.id) ?? { gig, tasks: [] };
      group.tasks.push(task);
      groups.set(gig.id, group);
    }
  }
  return [...groups.values()].toSorted((a, b) => a.gig.date.localeCompare(b.gig.date));
}

export function dueSummary(tasks: readonly OpenTask[]): DueSummary {
  const [next] = tasks.flatMap((task) =>
    task.dueDate === null
      ? []
      : [{ label: task.label, gigTitle: task.gig.title, dueDate: task.dueDate }],
  );
  return {
    overdue: tasks.filter((task) => task.level === "overdue").length,
    soon: tasks.filter((task) => task.level === "soon").length,
    next: next ?? null,
  };
}
