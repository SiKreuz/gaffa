import type { GigStatus } from "#lib/enums.js";
import { currentDay, currentTime, toDay } from "#lib/server/clock.js";

import { isReminded } from "../reminder";

type DueCandidate = { date: string; status: GigStatus; announcedAt: Date | null };

export function isDue(gig: DueCandidate, today: Temporal.PlainDate, reminderDays: number): boolean {
  const { days } = today.until(toDay(gig.date));
  return isReminded(gig.status) && gig.announcedAt === null && days >= 0 && days <= reminderDays;
}

export function reminderWindowEnd(today: Temporal.PlainDate, reminderDays: number) {
  return today.add({ days: reminderDays });
}

// The schedule only checks every few minutes, so a later post time could fall between the last check of a day and midnight.
const latestRun = Temporal.PlainTime.from("23:50");

const earlier = (a: Temporal.PlainTime, b: Temporal.PlainTime) =>
  Temporal.PlainTime.compare(a, b) < 0 ? a : b;

export function isRunTime(
  at: Temporal.Instant,
  lastRunDay: Temporal.PlainDate | null,
  time: Temporal.PlainTime,
): boolean {
  const ranToday = lastRunDay?.equals(currentDay(at)) ?? false;
  return !ranToday && Temporal.PlainTime.compare(currentTime(at), earlier(time, latestRun)) >= 0;
}
