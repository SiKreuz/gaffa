import { getIntlayer } from "intlayer";

import type { GigStatus } from "#lib/enums.js";
import type { Locale } from "#lib/i18n/locale.js";
import type { Member } from "#lib/user/user.types.js";

import { gigLabel } from "./calendar";
import type { GigCalendarEvent, TimetableEntry } from "./gig.types";
import { rosterGroups, rosterIcon } from "./rsvp";

type Entry = Pick<TimetableEntry, "kind" | "start" | "end" | "label">;

export type EventTimes = { start: string; end: string; nextDay: boolean };

export type ICalendarOptions = {
  now: Date;
  gigUrl: (id: string) => string;
  locale: Locale;
  members: readonly Member[];
};

const textsOf = (locale: Locale) => getIntlayer("ical", locale);

type Texts = ReturnType<typeof textsOf>;

const minutesPerDay = 24 * 60;
const maxLineOctets = 75;

const berlin = [
  "BEGIN:VTIMEZONE",
  "TZID:Europe/Berlin",
  "BEGIN:DAYLIGHT",
  "TZOFFSETFROM:+0100",
  "TZOFFSETTO:+0200",
  "TZNAME:CEST",
  "DTSTART:19700329T020000",
  "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
  "END:DAYLIGHT",
  "BEGIN:STANDARD",
  "TZOFFSETFROM:+0200",
  "TZOFFSETTO:+0100",
  "TZNAME:CET",
  "DTSTART:19701025T030000",
  "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
  "END:STANDARD",
  "END:VTIMEZONE",
];

const icalStatus: Record<GigStatus, string> = {
  inquiry: "TENTATIVE",
  option: "TENTATIVE",
  confirmed: "CONFIRMED",
  contracted: "CONFIRMED",
  played: "CONFIRMED",
  cancelled: "CANCELLED",
};

function summary(gig: GigCalendarEvent, texts: Texts): string {
  const title = gigLabel(gig);
  if (gig.status === "inquiry" || gig.status === "option") {
    return texts.tentative({ title });
  }
  return gig.status === "cancelled" ? texts.cancelled({ title }) : title;
}

const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

const toTime = (minutes: number) => {
  const inDay = minutes % minutesPerDay;
  return `${String(Math.floor(inDay / 60)).padStart(2, "0")}:${String(inDay % 60).padStart(2, "0")}`;
};

export function eventTimes(timetable: readonly Entry[]): EventTimes | null {
  const first = timetable.find((entry) => entry.start !== "");
  if (!first) {
    return null;
  }
  const start = toMinutes(first.start);
  const afterStart = (time: string) =>
    (toMinutes(time) - start + minutesPerDay) % minutesPerDay || minutesPerDay;
  const ends = [
    ...timetable
      .filter((entry) => entry.kind === "show" && entry.end !== "")
      .map((entry) => entry.end),
    ...timetable
      .filter((entry) => entry.kind === "curfew" && entry.start !== "")
      .map((entry) => entry.start),
  ];
  const duration = ends.length > 0 ? Math.max(...ends.map((end) => afterStart(end))) : 60;
  return {
    start: first.start,
    end: toTime(start + duration),
    nextDay: start + duration >= minutesPerDay,
  };
}

function escapeText(text: string): string {
  return text
    .replaceAll(/\r\n?/gu, "\n")
    .replaceAll(/(?![\t\n])\p{Cc}/gu, "")
    .replaceAll("\\", String.raw`\\`)
    .replaceAll(";", String.raw`\;`)
    .replaceAll(",", String.raw`\,`)
    .replaceAll("\n", String.raw`\n`);
}

function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    const limit = parts.length === 0 ? maxLineOctets : maxLineOctets - 1;
    if (encoder.encode(current + char).length > limit) {
      parts.push(current);
      current = "";
    }
    current += char;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

const basicDate = (date: string) => date.replaceAll("-", "");

const basicTime = (time: string) => `${time.replace(":", "")}00`;

function nextDate(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

function timeLines(gig: GigCalendarEvent): string[] {
  const times = eventTimes(gig.timetable);
  if (!times) {
    return [
      `DTSTART;VALUE=DATE:${basicDate(gig.date)}`,
      `DTEND;VALUE=DATE:${basicDate(nextDate(gig.date))}`,
    ];
  }
  const endDate = times.nextDay ? nextDate(gig.date) : gig.date;
  return [
    `DTSTART;TZID=Europe/Berlin:${basicDate(gig.date)}T${basicTime(times.start)}`,
    `DTEND;TZID=Europe/Berlin:${basicDate(endDate)}T${basicTime(times.end)}`,
  ];
}

function entryText({ kind, label }: Entry, texts: Texts): string {
  const kindText = texts.timetableKind[kind];
  if (label === "") {
    return kindText;
  }
  return kind === "other" ? label : `${kindText}: ${label}`;
}

function entryLine(entry: Entry, texts: Texts): string {
  const time = entry.end ? `${entry.start}–${entry.end}` : entry.start;
  return [time, entryText(entry, texts)].filter((part) => part !== "").join(" ");
}

function rosterLines(gig: GigCalendarEvent, members: readonly Member[], texts: Texts): string[] {
  const groups = rosterGroups(members, gig.rsvps).map(
    ({ answer, names }) => `${rosterIcon[answer ?? "open"]} ${names.join(", ")}`,
  );
  return groups.length > 0 ? [texts.whoIsIn, ...groups] : [];
}

function description(gig: GigCalendarEvent, members: readonly Member[], texts: Texts): string {
  const head = [
    texts.status({ status: texts.gigStatus[gig.status] }),
    ...(gig.tour ? [texts.tour(gig.tour)] : []),
  ];
  const blocks = [
    gig.timetable.map((entry) => entryLine(entry, texts)),
    rosterLines(gig, members, texts),
  ];
  return [...head, ...blocks.flatMap((block) => (block.length > 0 ? ["", ...block] : []))].join(
    "\n",
  );
}

function eventLines(
  gig: GigCalendarEvent,
  { now, gigUrl, locale, members }: ICalendarOptions,
): string[] {
  const texts = textsOf(locale);
  const location = gig.venue
    ? [gig.venue.name, gig.venue.address, gig.venue.city].filter((part) => part !== "").join(", ")
    : "";
  return [
    "BEGIN:VEVENT",
    `UID:${gig.id}@gigorga`,
    `DTSTAMP:${now.toISOString().replaceAll(/[-:]/gu, "").slice(0, 15)}Z`,
    ...timeLines(gig),
    `SUMMARY:${escapeText(summary(gig, texts))}`,
    ...(location === "" ? [] : [`LOCATION:${escapeText(location)}`]),
    `URL:${gigUrl(gig.id)}`,
    `STATUS:${icalStatus[gig.status]}`,
    `DESCRIPTION:${escapeText(description(gig, members, texts))}`,
    "END:VEVENT",
  ];
}

export function toICalendar(gigs: readonly GigCalendarEvent[], options: ICalendarOptions): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GigOrga//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:myband Gigs",
    "X-WR-TIMEZONE:Europe/Berlin",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
    ...berlin,
    ...gigs.flatMap((gig) => eventLines(gig, options)),
    "END:VCALENDAR",
  ];
  return `${lines.map((line) => fold(line)).join("\r\n")}\r\n`;
}
