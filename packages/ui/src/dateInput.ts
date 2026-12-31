import { tv } from "tailwind-variants";

import { addMonths } from "./calendar.js";

type DatePart = "day" | "month" | "year";

export type DatePattern = { order: DatePart[]; separator: string };

type DayMonthYear = { day: string; month: string; year: string | undefined };

const isoDate = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/u;
const separators = /[.,/\-\s]+/u;

function isDatePart(type: string): type is DatePart {
  return type === "day" || type === "month" || type === "year";
}

export function datePattern(tag: string): DatePattern {
  const parts = new Intl.DateTimeFormat(tag, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(Date.UTC(2026, 11, 4));
  const order = parts.map((part) => part.type).filter((type) => isDatePart(type));
  const separator = parts.find((part) => part.type === "literal")?.value ?? ".";
  return { order, separator };
}

export function formatDate(iso: string, pattern: DatePattern): string {
  const match = isoDate.exec(iso);
  if (match === null) {
    return "";
  }
  const values: Record<DatePart, string> = {
    day: match.groups?.day ?? "",
    month: match.groups?.month ?? "",
    year: match.groups?.year ?? "",
  };
  return pattern.order.map((part) => values[part]).join(pattern.separator);
}

function splitDigits(digits: string): string[] | undefined {
  if (digits.length === 4) {
    return [digits.slice(0, 2), digits.slice(2)];
  }
  if (digits.length === 6 || digits.length === 8) {
    return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)];
  }
  return undefined;
}

function splitText(text: string): string[] | undefined {
  const parts = text.split(separators).filter((part) => part !== "");
  if (parts.some((part) => !/^\d+$/u.test(part))) {
    return undefined;
  }
  if (parts.length === 1) {
    return splitDigits(parts[0] ?? "");
  }
  return parts.length === 2 || parts.length === 3 ? parts : undefined;
}

function assign(parts: string[], pattern: DatePattern): DayMonthYear {
  const order =
    parts.length === 3 ? pattern.order : pattern.order.filter((part) => part !== "year");
  const values = new Map(order.map((part, index) => [part, parts[index]]));
  return {
    day: values.get("day") ?? "",
    month: values.get("month") ?? "",
    year: values.get("year"),
  };
}

function fullYear(year: string): number | undefined {
  if (year.length === 2) {
    return 2000 + Number(year);
  }
  return year.length === 4 ? Number(year) : undefined;
}

function toIso(year: number, month: number, day: number): string | null {
  if (year < 1000) {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  const valid = date.getUTCMonth() === month - 1 && date.getUTCDate() === day && day > 0;
  return valid ? date.toISOString().slice(0, 10) : null;
}

function withoutYear(month: number, day: number, today: string): string | null {
  const thisYear = Number(today.slice(0, 4));
  const next = toIso(thisYear + 1, month, day);
  if (next !== null && next <= addMonths(today, 2)) {
    return next;
  }
  const last = toIso(thisYear - 1, month, day);
  if (last !== null && last >= addMonths(today, -1)) {
    return last;
  }
  return toIso(thisYear, month, day);
}

function fromParts({ day, month, year }: DayMonthYear, today: string): string | null {
  if (day.length > 2 || month.length > 2) {
    return null;
  }
  if (year === undefined) {
    return withoutYear(Number(month), Number(day), today);
  }
  const typedYear = fullYear(year);
  return typedYear === undefined ? null : toIso(typedYear, Number(month), Number(day));
}

export function parseDate(text: string, pattern: DatePattern, today: string): string | null {
  const trimmed = text.trim();
  if (trimmed === "") {
    return "";
  }
  const iso = isoDate.exec(trimmed);
  if (iso !== null) {
    return toIso(Number(iso.groups?.year), Number(iso.groups?.month), Number(iso.groups?.day));
  }
  const parts = splitText(trimmed);
  return parts === undefined ? null : fromParts(assign(parts, pattern), today);
}

export function isCompleteDate(text: string, pattern: DatePattern, today: string): boolean {
  const trimmed = text.trim();
  const fourDigitYear = isoDate.test(trimmed) || /^\d{8}$|[.,/\-\s]\d{4}$/u.test(trimmed);
  const parsed = parseDate(trimmed, pattern, today);
  return fourDigitYear && parsed !== null && parsed !== "";
}

type DateState = { value: string; min: string; max: string; unreadable: boolean };

export function dateProblem({
  value,
  min,
  max,
  unreadable,
}: DateState): "unreadable" | "early" | "late" | undefined {
  if (unreadable) {
    return "unreadable";
  }
  if (value !== "" && min !== "" && value < min) {
    return "early";
  }
  return value !== "" && max !== "" && value > max ? "late" : undefined;
}

export const dateInput = tv({
  slots: {
    wrapper: "relative",
    input: "pr-11",
    trigger:
      "absolute inset-y-0 right-1.5 my-auto inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4",
  },
});
