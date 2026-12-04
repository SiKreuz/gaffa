import { tv } from "tailwind-variants";

import { centeredWithoutAnchor } from "./popover.js";

export type WeekStart = 0 | 1;

const sundayRegions = new Set([
  "US",
  "CA",
  "MX",
  "BR",
  "JP",
  "KR",
  "TW",
  "HK",
  "IL",
  "PH",
  "IN",
  "ZA",
]);

function utc(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function todayIso(now = new Date()): string {
  return toIso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

export function addDays(day: string, days: number): string {
  const date = utc(day);
  date.setUTCDate(date.getUTCDate() + days);
  return toIso(date);
}

export function addMonths(day: string, months: number): string {
  const date = utc(day);
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
  ).getUTCDate();
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return toIso(target);
}

export function weekStart(tag: string): WeekStart {
  const region = new Intl.Locale(tag).maximize().region ?? "";
  return sundayRegions.has(region) ? 0 : 1;
}

function startOfWeek(day: string, start: WeekStart): string {
  const offset = (utc(day).getUTCDay() - start + 7) % 7;
  return addDays(day, -offset);
}

export function monthGrid(day: string, start: WeekStart): string[][] {
  const first = `${day.slice(0, 7)}-01`;
  const nextMonth = addMonths(first, 1);
  const weeks: string[][] = [];
  for (let monday = startOfWeek(first, start); monday < nextMonth; monday = addDays(monday, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(monday, index)));
  }
  return weeks;
}

export function clampDate(day: string, min: string, max: string): string {
  if (min !== "" && day < min) {
    return min;
  }
  return max !== "" && day > max ? max : day;
}

type Key = { key: string; shiftKey: boolean };

export function keyTarget(
  { key, shiftKey }: Key,
  day: string,
  start: WeekStart,
): string | undefined {
  const weekFirst = startOfWeek(day, start);
  const moves: Record<string, () => string> = {
    ArrowLeft: () => addDays(day, -1),
    ArrowRight: () => addDays(day, 1),
    ArrowUp: () => addDays(day, -7),
    ArrowDown: () => addDays(day, 7),
    Home: () => weekFirst,
    End: () => addDays(weekFirst, 6),
    PageUp: () => addMonths(day, shiftKey ? -12 : -1),
    PageDown: () => addMonths(day, shiftKey ? 12 : 1),
  };
  return moves[key]?.();
}

export const calendar = tv({
  slots: {
    panel: [
      "inset-auto m-0 mt-1 flex-col gap-2 rounded-lg border border-border bg-surface p-3 text-sm text-text shadow-lg open:flex [position-area:bottom_span-left] [position-try-fallbacks:flip-block,flip-inline]",
      centeredWithoutAnchor,
    ],
    header: "flex items-center justify-between gap-2",
    title: "font-semibold",
    step: "inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent [&_svg]:size-4",
    grid: "border-collapse",
    weekday: "size-9 text-xs font-medium text-muted",
    day: "size-9 cursor-pointer rounded-md tabular-nums hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent aria-[current=date]:font-semibold aria-[current=date]:not-aria-pressed:text-accent aria-pressed:bg-accent aria-pressed:text-accent-contrast aria-pressed:hover:bg-accent",
  },
  variants: {
    outside: { true: { day: "text-muted" } },
  },
});
