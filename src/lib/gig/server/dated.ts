import { currentDay, dayText } from "#lib/server/clock.js";

type DatedRow = { date: Temporal.PlainDate; openUntil?: Temporal.PlainDate | null };

export function datedText({ date, openUntil = null }: DatedRow): {
  date: string;
  openUntil: string | null;
} {
  return { date: dayText(date), openUntil: dayText(openUntil) };
}

export function overWhenRemoved(
  { date, openUntil = null }: DatedRow,
  removedAt: Temporal.Instant,
): boolean {
  return Temporal.PlainDate.compare(openUntil ?? date, currentDay(removedAt)) < 0;
}
