import { weekdays } from "#lib/enums.js";
import type { Weekday } from "#lib/enums.js";
import { addDays } from "#lib/format.js";
import type { UserId } from "#lib/ids.js";
import { answerOf } from "#lib/rsvp/roster.js";

import type { Rehearsal } from "./rehearsal.types";

type Dated = { date: string; start: string };

type Span = { date: string; endDate: string | null };

export const byStartTime = (a: Dated, b: Dated): number =>
  a.date.localeCompare(b.date) || a.start.localeCompare(b.start);

export const lastDay = ({ date, endDate }: Span): string => endDate ?? date;

export function rehearsalTimes(
  rehearsal: Span & { start: string; end: string },
  shortDay: (isoDate: string) => string,
): string {
  if (rehearsal.endDate === null) {
    return `${rehearsal.start}–${rehearsal.end}`;
  }
  return `${shortDay(rehearsal.date)} ${rehearsal.start} – ${shortDay(rehearsal.endDate)} ${rehearsal.end}`;
}

const maxSpanDays = 14;

export const isShortEnough = (rehearsal: Span): boolean =>
  lastDay(rehearsal) <= addDays(rehearsal.date, maxSpanDays);

export function rehearsalDays(rehearsal: Span): string[] {
  const days = [rehearsal.date];
  for (let day = addDays(rehearsal.date, 1); day <= lastDay(rehearsal); day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

export function rehearsalsByDay<T extends Span>(rehearsals: readonly T[]): Map<string, T[]> {
  const byDay = new Map<string, T[]>();
  for (const rehearsal of rehearsals) {
    for (const day of rehearsalDays(rehearsal)) {
      byDay.set(day, [...(byDay.get(day) ?? []), rehearsal]);
    }
  }
  return byDay;
}

export function splitByDate<T extends Dated & Span>(
  rehearsals: readonly T[],
  today: string,
): { upcoming: T[]; past: T[] } {
  const sorted = rehearsals.toSorted(byStartTime);
  return {
    upcoming: sorted.filter((rehearsal) => lastDay(rehearsal) >= today),
    past: sorted.filter((rehearsal) => lastDay(rehearsal) < today).toReversed(),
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

export function isOpenFor(rehearsal: Rehearsal, userId: UserId, today: string): boolean {
  return (
    lastDay(rehearsal) >= today &&
    !rehearsal.cancelled &&
    answerOf(rehearsal.rsvps, userId) === null
  );
}

export function openCount(rehearsals: readonly Rehearsal[], userId: UserId, today: string): number {
  return rehearsals.filter((rehearsal) => isOpenFor(rehearsal, userId, today)).length;
}
