import { z } from "zod";

import type { TimetableKind } from "#lib/enums.js";
import { addDays } from "#lib/format.js";
import type { GigId } from "#lib/ids.js";

import type { StatusOfGig } from "./status";

export type CalendarDay = { date: string; inMonth: boolean };

const monthSchema = z.string().regex(/^\d{4}-(?:0[1-9]|1[0-2])$/u);

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

function monthStart(month: string): Date {
  return new Date(`${month}-01T00:00:00Z`);
}

export function monthParam(param: string | null): string | null {
  const result = monthSchema.safeParse(param);
  return result.success ? result.data : null;
}

export function calendarMonth(param: string | null, today: string): string {
  return monthParam(param) ?? today.slice(0, 7);
}

export function calendarSearch(month: string | null): string {
  return month === null ? "" : `?month=${month}`;
}

export function shiftMonth(month: string, delta: number): string {
  const date = monthStart(month);
  date.setUTCMonth(date.getUTCMonth() + delta);
  return isoDate(date).slice(0, 7);
}

export function monthGrid(month: string): CalendarDay[][] {
  const first = monthStart(month);
  const daysBefore = (first.getUTCDay() + 6) % 7;
  const last = monthStart(shiftMonth(month, 1));
  last.setUTCDate(0);
  const daysAfter = (7 - last.getUTCDay()) % 7;
  const count = daysBefore + last.getUTCDate() + daysAfter;
  const days = Array.from({ length: count }, (_, index) => {
    const date = new Date(first);
    date.setUTCDate(1 - daysBefore + index);
    return { date: isoDate(date), inMonth: isoDate(date).startsWith(month) };
  });
  return Array.from({ length: count / 7 }, (_, week) => days.slice(week * 7, week * 7 + 7));
}

function daysOf({ date, openUntil = null }: { date: string; openUntil?: string | null }) {
  const days: string[] = [];
  for (let day = date; day <= (openUntil ?? date); day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

export function gigsByDate<T extends { date: string; openUntil?: string | null }>(
  gigs: readonly T[],
): Map<string, T[]> {
  const byDate = new Map<string, T[]>();
  for (const gig of gigs) {
    for (const day of daysOf(gig)) {
      byDate.set(day, [...(byDate.get(day) ?? []), gig]);
    }
  }
  return byDate;
}

export function calendarGigs<T extends Pick<StatusOfGig, "status">>(gigs: readonly T[]): T[] {
  return gigs.filter((gig) => gig.status !== "declined");
}

export function webcalUrl(feedUrl: string): string {
  return feedUrl.replace(/^https?:/u, "webcal:");
}

type LabelledGig = { title: string; venue: { name: string } | null };

type TimedGig = { departure: string; getIn: string; showTime: string };

export type CalendarGig = StatusOfGig &
  TimedGig & {
    id: GigId;
    title: string;
    venue: { name: string; city: string } | null;
    tour: { name: string } | null;
  };

export function gigLabel(gig: LabelledGig): string {
  return gig.venue && gig.venue.name !== gig.title ? `${gig.title} · ${gig.venue.name}` : gig.title;
}

export function initialDay(month: string, today: string, gigDates: readonly string[]): string {
  if (today.startsWith(month)) {
    return today;
  }
  return gigDates.toSorted().find((date) => date.startsWith(month)) ?? `${month}-01`;
}

export function dayTime(gig: TimedGig): { kind: TimetableKind; time: string } | null {
  if (gig.departure) {
    return { kind: "departure", time: gig.departure };
  }
  if (gig.getIn) {
    return { kind: "getin", time: gig.getIn };
  }
  if (gig.showTime) {
    return { kind: "show", time: gig.showTime };
  }
  return null;
}
