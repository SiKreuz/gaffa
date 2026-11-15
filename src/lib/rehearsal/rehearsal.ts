import { weekdays } from "#lib/enums.js";
import type { Weekday } from "#lib/enums.js";
import { addDays } from "#lib/format.js";
import { answerOf } from "#lib/rsvp/roster.js";

import type { Rehearsal } from "./rehearsal.types";

type Dated = { date: string; start: string };

export const byStartTime = (a: Dated, b: Dated): number =>
  a.date.localeCompare(b.date) || a.start.localeCompare(b.start);

export function splitByDate<T extends Dated>(
  rehearsals: readonly T[],
  today: string,
): { upcoming: T[]; past: T[] } {
  const sorted = rehearsals.toSorted(byStartTime);
  return {
    upcoming: sorted.filter((rehearsal) => rehearsal.date >= today),
    past: sorted.filter((rehearsal) => rehearsal.date < today).toReversed(),
  };
}

const seriesHorizonDays = 84;

type Series = { weekday: Weekday; from: string; until: string };

const dayMs = 24 * 60 * 60 * 1000;

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

export function seriesDates({ weekday, from, until }: Series): string[] {
  const first = new Date(`${from}T00:00:00Z`);
  const mondayBased = (first.getUTCDay() + 6) % 7;
  const offset = (weekdays.indexOf(weekday) - mondayBased + 7) % 7;
  const dates: string[] = [];
  for (
    let time = first.getTime() + offset * dayMs;
    isoDate(new Date(time)) <= until;
    time += 7 * dayMs
  ) {
    dates.push(isoDate(new Date(time)));
  }
  return dates;
}

export function fillUntil(today: string, until: string | null): string {
  const horizon = addDays(today, seriesHorizonDays);
  return until !== null && until < horizon ? until : horizon;
}

export const endBefore = (date: string): string => addDays(date, -1);

type SeriesRule = { weekday: Weekday; from: string; until: string | null };

export function previewDates(
  { weekday, from, until }: SeriesRule,
  count: number,
): { dates: string[]; more: boolean } {
  const reach = addDays(from, 7 * (count + 1));
  const dates = seriesDates({
    weekday,
    from,
    until: until !== null && until < reach ? until : reach,
  });
  return { dates: dates.slice(0, count), more: dates.length > count };
}

export function isOpenFor(rehearsal: Rehearsal, userId: string, today: string): boolean {
  return (
    rehearsal.date >= today && !rehearsal.cancelled && answerOf(rehearsal.rsvps, userId) === null
  );
}

export function openCount(rehearsals: readonly Rehearsal[], userId: string, today: string): number {
  return rehearsals.filter((rehearsal) => isOpenFor(rehearsal, userId, today)).length;
}
