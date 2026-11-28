import { addDays } from "#lib/format.js";

import type { Festival } from "./festival.types";

type Span = Pick<Festival, "startDate" | "endDate">;

export const maxFestivalDays = 14;

const isoDay = /^\d{4}-\d{2}-\d{2}$/u;

export function festivalDays({ startDate, endDate }: Span): string[] {
  const days: string[] = [];
  if (!isoDay.test(startDate) || !isoDay.test(endDate)) {
    return days;
  }
  for (
    let day = startDate;
    day <= endDate && days.length <= maxFestivalDays;
    day = addDays(day, 1)
  ) {
    days.push(day);
  }
  return days;
}

export function festivalYear({ startDate }: Pick<Festival, "startDate">): number {
  return Number(startDate.slice(0, 4));
}

export function festivalLabel(festival: Pick<Festival, "name" | "startDate">): string {
  return `${festival.name} ${festivalYear(festival)}`;
}

export function isPastFestival({ endDate }: Pick<Festival, "endDate">, today: string): boolean {
  return endDate < today;
}

export function festivalsByYear<Dated extends Pick<Festival, "startDate">>(
  festivals: readonly Dated[],
): { year: number; festivals: Dated[] }[] {
  const sorted = festivals.toSorted((a, b) => a.startDate.localeCompare(b.startDate));
  const groups = Map.groupBy(sorted, (festival) => festivalYear(festival));
  return [...groups]
    .map(([year, inYear]) => ({ year, festivals: inYear }))
    .toSorted((a, b) => b.year - a.year);
}
