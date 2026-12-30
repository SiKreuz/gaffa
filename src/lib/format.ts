import { intlLocale } from "./i18n/locale";
import type { Locale } from "./i18n/locale";

const parse = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function durationText(minutes: number | null): string {
  if (minutes === null) {
    return "–";
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

function dateFormats(tag: string) {
  const utc = { timeZone: "UTC" } as const;
  const shortDate = new Intl.DateTimeFormat(tag, {
    ...utc,
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const longDate = new Intl.DateTimeFormat(tag, {
    ...utc,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const tile = new Intl.DateTimeFormat(tag, {
    ...utc,
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const dayRange = new Intl.DateTimeFormat(tag, { ...utc, day: "2-digit", month: "2-digit" });
  return { shortDate, longDate, tile, dayRange };
}

function monthFormats(tag: string) {
  const utc = { timeZone: "UTC" } as const;
  const month = new Intl.DateTimeFormat(tag, { ...utc, month: "long", year: "numeric" });
  const monthName = new Intl.DateTimeFormat(tag, { ...utc, month: "long" });
  return {
    month: (isoDate: string) => month.format(parse(isoDate)),
    monthName: (isoDate: string) => monthName.format(parse(isoDate)),
  };
}

function fileFormats(tag: string) {
  const megabytes = new Intl.NumberFormat(tag, { maximumFractionDigits: 1, useGrouping: false });
  const berlin = { day: "2-digit", month: "2-digit", timeZone: "Europe/Berlin" } as const;
  const dayMonth = new Intl.DateTimeFormat(tag, berlin);
  const dayMonthYear = new Intl.DateTimeFormat(tag, { ...berlin, year: "numeric" });
  return {
    fileSize: (bytes: number) =>
      bytes < 1024 * 1024
        ? `${Math.max(1, Math.round(bytes / 1024))} KB`
        : `${megabytes.format(bytes / 1024 / 1024)} MB`,
    dayMonth: (moment: Date) => dayMonth.format(moment),
    dayMonthOf: (isoDate: string) => dayMonth.format(new Date(`${isoDate}T12:00:00Z`)),
    dayMonthYear: (moment: Date) => dayMonthYear.format(moment),
  };
}

function amountFormats(tag: string) {
  const cents = { style: "currency", currency: "EUR", minimumFractionDigits: 2 } as const;
  const amount = new Intl.NumberFormat(tag, cents);
  const signed = new Intl.NumberFormat(tag, { ...cents, signDisplay: "exceptZero" });
  return {
    amount: (value: number | null) => (value === null ? "–" : amount.format(value)),
    signedAmount: (value: number | null) => (value === null ? "–" : signed.format(value)),
  };
}

type DateTile = { weekday: string; day: string; month: string };

function shortDayText({ weekday, day, month }: DateTile, locale: Locale): string {
  return locale === "de" ? `${weekday} ${day}. ${month}` : `${weekday} ${day} ${month}`;
}

function createFormatter(locale: Locale) {
  const tag = intlLocale(locale);
  const { shortDate, longDate, tile, dayRange } = dateFormats(tag);
  const money = new Intl.NumberFormat(tag, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
  const number = new Intl.NumberFormat(tag, { maximumFractionDigits: 3, useGrouping: false });
  const names = new Intl.ListFormat(tag, { type: "conjunction" });
  const nearDay = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
  const farDay = new Intl.RelativeTimeFormat(tag, { numeric: "always" });

  function germanDate(isoDate: string): string {
    const parts = shortDate.formatToParts(parse(isoDate));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((entry) => entry.type === type)?.value ?? "";
    return `${part("weekday")} ${part("day")}.${part("month")}.${part("year")}`;
  }

  function dateTile(isoDate: string): DateTile {
    const parts = tile.formatToParts(parse(isoDate));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      (parts.find((entry) => entry.type === type)?.value ?? "").replace(".", "");
    return { weekday: part("weekday"), day: part("day"), month: part("month") };
  }

  return {
    dateTile,
    shortDay: (isoDate: string) => shortDayText(dateTile(isoDate), locale),
    date: (isoDate: string) =>
      locale === "de" ? germanDate(isoDate) : shortDate.format(parse(isoDate)),
    longDate: (isoDate: string) => longDate.format(parse(isoDate)),
    dayRange: (start: string, end: string) => dayRange.formatRange(parse(start), parse(end)),
    money: (value: number | null) => (value === null ? "–" : money.format(value)),
    number: (value: number | null) => (value === null ? "" : number.format(value)),
    duration: durationText,
    list: (items: readonly string[]) => names.format(items),
    ...monthFormats(tag),
    ...fileFormats(tag),
    ...amountFormats(tag),
    relativeDay(isoDate: string, today: string) {
      const days = daysUntil(isoDate, today);
      return Math.abs(days) <= 1
        ? capitalized(nearDay.format(days, "day"))
        : farDay.format(days, "day");
    },
  };
}

export type Formatter = ReturnType<typeof createFormatter>;

const formatters = new Map<Locale, Formatter>();

export function formatter(locale: Locale): Formatter {
  const cached = formatters.get(locale);
  if (cached) {
    return cached;
  }
  const created = createFormatter(locale);
  formatters.set(locale, created);
  return created;
}

export function daysUntil(isoDate: string, today: string): number {
  return Math.round((parse(isoDate).getTime() - parse(today).getTime()) / 86_400_000);
}

export function addDays(isoDate: string, days: number): string {
  const moved = parse(isoDate);
  moved.setUTCDate(moved.getUTCDate() + days);
  return moved.toISOString().slice(0, 10);
}

export function daysBetween(first: string, last: string): string[] {
  const count = Math.max(0, daysUntil(last, first) + 1);
  return Array.from({ length: count }, (_, index) => addDays(first, index));
}

export function todayIso(now = new Date()): string {
  return now.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
}

export function timeNow(now = new Date()): string {
  return now.toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Berlin",
  });
}

export function parseNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") {
    return null;
  }
  const number = Number(trimmed.replace(",", "."));
  return Number.isFinite(number) ? number : null;
}

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
