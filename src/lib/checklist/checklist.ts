import { getIntlayer } from "intlayer";

import { checklistPhases } from "#lib/enums.js";
import type { ChecklistPhase, DueUnit, QuickDue } from "#lib/enums.js";
import { daysUntil } from "#lib/format.js";
import { intlLocale } from "#lib/i18n/locale.js";
import type { Locale } from "#lib/i18n/locale.js";

export type Due = { amount: number | null; unit: DueUnit };

const daysPerUnit = { weeksBefore: -7, daysBefore: -1, daysAfter: 1, weeksAfter: 7 } as const;

export function offsetToDue(offset: number | null): Due {
  if (offset === null) {
    return { amount: null, unit: "none" };
  }
  if (offset === 0) {
    return { amount: null, unit: "gigDay" };
  }
  const weeks = offset % 7 === 0;
  if (offset < 0) {
    return weeks
      ? { amount: -offset / 7, unit: "weeksBefore" }
      : { amount: -offset, unit: "daysBefore" };
  }
  return weeks ? { amount: offset / 7, unit: "weeksAfter" } : { amount: offset, unit: "daysAfter" };
}

export const quickDueOffsets: Record<QuickDue, number | null> = {
  weekBefore: -7,
  threeDaysBefore: -3,
  dayBefore: -1,
  gigDay: 0,
  threeDaysAfter: 3,
  none: null,
};

export function hasAmount(unit: DueUnit): boolean {
  return unit !== "none" && unit !== "gigDay";
}

export function dueToOffset(amount: number | null, unit: DueUnit): number | null {
  if (unit === "none") {
    return null;
  }
  if (unit === "gigDay") {
    return 0;
  }
  return (amount ?? 0) * daysPerUnit[unit];
}

export function phaseOf(offset: number | null): ChecklistPhase {
  if (offset === null || offset < -7) {
    return "preparation";
  }
  return offset <= 0 ? "gigWeek" : "after";
}

type Ordered = { dueOffsetDays: number | null; position: number };

function byDue(a: Ordered, b: Ordered): number {
  const offsetA = a.dueOffsetDays ?? Number.POSITIVE_INFINITY;
  const offsetB = b.dueOffsetDays ?? Number.POSITIVE_INFINITY;
  if (offsetA !== offsetB) {
    return offsetA < offsetB ? -1 : 1;
  }
  return a.position - b.position;
}

export function orderItems<T extends Ordered>(items: readonly T[]): T[] {
  return items.toSorted(byDue);
}

export function groupByPhase<T>(
  items: readonly T[],
  offsetOf: (item: T) => number | null,
): { phase: ChecklistPhase; items: T[] }[] {
  return checklistPhases
    .map((phase) => ({ phase, items: items.filter((item) => phaseOf(offsetOf(item)) === phase) }))
    .filter((group) => group.items.length > 0);
}

export function postedDue<T extends Due>(row: T): T {
  return hasAmount(row.unit) ? row : { ...row, amount: null };
}

export type Urgency = "overdue" | "soon" | "later";

const soonDays = 7;
const countdownDays = 14;

export function dueDate(gigDate: string, offset: number | null): string | null {
  if (offset === null) {
    return null;
  }
  const date = new Date(`${gigDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  const year = date.getUTCFullYear();
  return year >= 0 && year <= 9999 ? date.toISOString().slice(0, 10) : null;
}

export function urgency(due: string | null, today: string): Urgency | null {
  if (due === null) {
    return null;
  }
  const days = daysUntil(due, today);
  if (days < 0) {
    return "overdue";
  }
  return days <= soonDays ? "soon" : "later";
}

function dayAndMonth(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export function dueLabel(due: string, today: string, locale: Locale): string {
  const texts = getIntlayer("checklist", locale).due;
  const days = daysUntil(due, today);
  if (days === -1) {
    return texts.yesterday;
  }
  if (days < 0) {
    return texts.daysAgo({ days: -days });
  }
  if (days === 0) {
    return texts.today;
  }
  if (days === 1) {
    return texts.tomorrow;
  }
  if (days <= countdownDays) {
    return texts.inDays({ days });
  }
  return texts.until({ date: dayAndMonth(due, locale) });
}
