import { intlLocale } from "./i18n/locale";
import type { Locale } from "./i18n/locale";

const parse = (isoDate: string) => new Date(`${isoDate}T00:00:00Z`);

const capitalized = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function durationText(minutes: number | null): string {
  if (minutes === null) return "–";
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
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
  const month = new Intl.DateTimeFormat(tag, { ...utc, month: "long", year: "numeric" });
  return { shortDate, longDate, month };
}

function createFormatter(locale: Locale) {
  const tag = intlLocale(locale);
  const { shortDate, longDate, month } = dateFormats(tag);
  const money = new Intl.NumberFormat(tag, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
  const number = new Intl.NumberFormat(tag, { maximumFractionDigits: 3, useGrouping: false });
  const nearDay = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
  const farDay = new Intl.RelativeTimeFormat(tag, { numeric: "always" });

  function germanDate(isoDate: string): string {
    const parts = shortDate.formatToParts(parse(isoDate));
    const part = (type: Intl.DateTimeFormatPartTypes) =>
      parts.find((entry) => entry.type === type)?.value ?? "";
    return `${part("weekday")} ${part("day")}.${part("month")}.${part("year")}`;
  }

  return {
    date: (isoDate: string) =>
      locale === "de" ? germanDate(isoDate) : shortDate.format(parse(isoDate)),
    longDate: (isoDate: string) => longDate.format(parse(isoDate)),
    month: (isoDate: string) => month.format(parse(isoDate)),
    money: (value: number | null) => (value === null ? "–" : money.format(value)),
    number: (value: number | null) => (value === null ? "" : number.format(value)),
    duration: durationText,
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
  if (cached) return cached;
  const created = createFormatter(locale);
  formatters.set(locale, created);
  return created;
}

const german = () => formatter("de");

export const formatDate = (isoDate: string) => german().date(isoDate);
export const formatLongDate = (isoDate: string) => german().longDate(isoDate);
export const formatMonth = (isoDate: string) => german().month(isoDate);
export const formatMoney = (value: number | null) => german().money(value);
export const formatDuration = durationText;

export function daysUntil(isoDate: string, today: string): number {
  return Math.round((parse(isoDate).getTime() - parse(today).getTime()) / 86_400_000);
}

export const relativeDay = (isoDate: string, today: string) => german().relativeDay(isoDate, today);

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

export const formatNumber = (value: number | null) => german().number(value);

export function parseNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const number = Number(trimmed.replace(",", "."));
  return Number.isFinite(number) ? number : null;
}
