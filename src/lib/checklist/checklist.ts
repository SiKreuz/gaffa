import type { ChecklistPhase, DueUnit } from "#lib/labels.js";

export type Due = { amount: number | null; unit: DueUnit };

const daysPerUnit = { weeksBefore: -7, daysBefore: -1, daysAfter: 1, weeksAfter: 7 } as const;

export function offsetToDue(offset: number | null): Due {
  if (offset === null) return { amount: null, unit: "none" };
  if (offset === 0) return { amount: null, unit: "gigDay" };
  const weeks = offset % 7 === 0;
  if (offset < 0) {
    return weeks
      ? { amount: -offset / 7, unit: "weeksBefore" }
      : { amount: -offset, unit: "daysBefore" };
  }
  return weeks ? { amount: offset / 7, unit: "weeksAfter" } : { amount: offset, unit: "daysAfter" };
}

export function dueToOffset(amount: number | null, unit: DueUnit): number | null {
  if (unit === "none") return null;
  if (unit === "gigDay") return 0;
  return (amount ?? 0) * daysPerUnit[unit];
}

export function phaseOf(offset: number | null): ChecklistPhase {
  if (offset === null || offset < -7) return "preparation";
  return offset <= 0 ? "gigWeek" : "after";
}

type Ordered = { dueOffsetDays: number | null; position: number };

function byDue(a: Ordered, b: Ordered): number {
  const offsetA = a.dueOffsetDays ?? Number.POSITIVE_INFINITY;
  const offsetB = b.dueOffsetDays ?? Number.POSITIVE_INFINITY;
  if (offsetA !== offsetB) return offsetA < offsetB ? -1 : 1;
  return a.position - b.position;
}

export function orderItems<T extends Ordered>(items: readonly T[]): T[] {
  return items.toSorted(byDue);
}
