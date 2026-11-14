import { weekdays } from "#lib/enums.js";
import type { Weekday } from "#lib/enums.js";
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

export const maxSeriesDates = 53;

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
    isoDate(new Date(time)) <= until && dates.length <= maxSeriesDates;
    time += 7 * dayMs
  ) {
    dates.push(isoDate(new Date(time)));
  }
  return dates;
}

export function isOpenFor(rehearsal: Rehearsal, userId: string, today: string): boolean {
  return (
    rehearsal.date >= today && !rehearsal.cancelled && answerOf(rehearsal.rsvps, userId) === null
  );
}

export function openCount(rehearsals: readonly Rehearsal[], userId: string, today: string): number {
  return rehearsals.filter((rehearsal) => isOpenFor(rehearsal, userId, today)).length;
}
