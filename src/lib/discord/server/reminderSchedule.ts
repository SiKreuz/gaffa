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

export function isRunTime(
  at: Temporal.Instant,
  lastRunDay: Temporal.PlainDate | null,
  time: string,
): boolean {
  const ranToday = lastRunDay?.equals(currentDay(at)) ?? false;
  return (
    !ranToday && Temporal.PlainTime.compare(currentTime(at), Temporal.PlainTime.from(time)) >= 0
  );
}
