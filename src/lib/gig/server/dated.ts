import { dayText } from "#lib/server/clock.js";

type DatedRow = { date: Temporal.PlainDate; openUntil?: Temporal.PlainDate | null };

export function datedText({ date, openUntil = null }: DatedRow): {
  date: string;
  openUntil: string | null;
} {
  return { date: dayText(date), openUntil: dayText(openUntil) };
}
