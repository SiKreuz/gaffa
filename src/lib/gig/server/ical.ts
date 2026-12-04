import { getIntlayer } from "intlayer";

import type { GigStatus } from "#lib/enums.js";
import type { Locale } from "#lib/i18n/locale.js";
import {
  allDayLines,
  descriptionText,
  rosterBlock,
  escapeText,
  nextDate,
  stampLine,
  timedLines,
} from "#lib/ical/server/ical.js";
import type { GigId } from "#lib/ids.js";
import type { Member } from "#lib/user/user.types.js";
import { postalAddress } from "#lib/venue/venue.js";

import { gigLabel } from "../calendar";
import { inGigDayOrder } from "../daysheet";
import type { GigCalendarEvent, TimetableEntry } from "../gig.types";

type Entry = Pick<TimetableEntry, "kind" | "start" | "end" | "label">;

export type EventTimes = { start: string; end: string; nextDay: boolean };

export type ICalendarOptions = {
  now: Temporal.Instant;
  gigUrl: (id: GigId) => string;
  locale: Locale;
  members: readonly Member[];
};

const textsOf = (locale: Locale) => getIntlayer("ical", locale);

type Texts = ReturnType<typeof textsOf>;

const minutesPerDay = 24 * 60;

const icalStatus: Record<GigStatus, string> = {
  requested: "TENTATIVE",
  pending: "TENTATIVE",
  confirmed: "CONFIRMED",
  declined: "CANCELLED",
  cancelled: "CANCELLED",
};

function summary(gig: GigCalendarEvent, texts: Texts): string {
  const title = gigLabel(gig);
  if (gig.status === "pending") {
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
  const [first] = inGigDayOrder(timetable);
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

function timeLines(gig: GigCalendarEvent): string[] {
  const times = eventTimes(gig.timetable);
  if (!times) {
    return allDayLines(gig.date);
  }
  const endDate = times.nextDay ? nextDate(gig.date) : gig.date;
  return timedLines({ date: gig.date, start: times.start, endDate, end: times.end });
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

function description(gig: GigCalendarEvent, members: readonly Member[], texts: Texts): string {
  const head = [
    texts.status({ status: texts.gigStatus[gig.status] }),
    ...(gig.tour ? [texts.tour(gig.tour)] : []),
  ];
  return descriptionText([
    head,
    gig.timetable.map((entry) => entryLine(entry, texts)),
    rosterBlock(members, gig.rsvps, texts.whoIsIn),
  ]);
}

function eventLines(
  gig: GigCalendarEvent,
  { now, gigUrl, locale, members }: ICalendarOptions,
): string[] {
  const texts = textsOf(locale);
  const location = gig.venue
    ? [gig.venue.name, postalAddress(gig.venue)].filter((part) => part !== "").join(", ")
    : "";
  return [
    "BEGIN:VEVENT",
    `UID:${gig.id}@gaffa`,
    stampLine(now),
    ...timeLines(gig),
    `SUMMARY:${escapeText(summary(gig, texts))}`,
    ...(location === "" ? [] : [`LOCATION:${escapeText(location)}`]),
    `URL:${gigUrl(gig.id)}`,
    `STATUS:${icalStatus[gig.status]}`,
    `DESCRIPTION:${escapeText(description(gig, members, texts))}`,
    "END:VEVENT",
  ];
}

const leftOut: ReadonlySet<GigStatus> = new Set(["requested", "declined"]);

export function gigEvents(
  gigs: readonly GigCalendarEvent[],
  options: ICalendarOptions,
): string[][] {
  return gigs.filter((gig) => !leftOut.has(gig.status)).map((gig) => eventLines(gig, options));
}
