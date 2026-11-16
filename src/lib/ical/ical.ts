import { rosterLines } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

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

export function escapeText(text: string): string {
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

export function nextDate(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

export function stampLine(now: Date): string {
  return `DTSTAMP:${now.toISOString().replaceAll(/[-:]/gu, "").slice(0, 15)}Z`;
}

export function allDayLines(date: string): string[] {
  return [`DTSTART;VALUE=DATE:${basicDate(date)}`, `DTEND;VALUE=DATE:${basicDate(nextDate(date))}`];
}

type Span = { date: string; start: string; endDate: string; end: string };

export function timedLines({ date, start, endDate, end }: Span): string[] {
  return [
    `DTSTART;TZID=Europe/Berlin:${basicDate(date)}T${basicTime(start)}`,
    `DTEND;TZID=Europe/Berlin:${basicDate(endDate)}T${basicTime(end)}`,
  ];
}

export function descriptionText(blocks: readonly (readonly string[])[]): string {
  return blocks
    .filter((block) => block.length > 0)
    .map((block) => block.join("\n"))
    .join("\n\n");
}

export function rosterBlock(
  members: readonly Member[],
  rsvps: readonly MemberRsvp[],
  heading: string,
): string[] {
  const lines = rosterLines(members, rsvps);
  return lines.length > 0 ? [heading, ...lines] : [];
}

export function calendarFeed(name: string, events: readonly string[][]): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gaffa//Gaffa//DE",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(name)}`,
    "X-WR-TIMEZONE:Europe/Berlin",
    "REFRESH-INTERVAL;VALUE=DURATION:PT1H",
    "X-PUBLISHED-TTL:PT1H",
    ...berlin,
    ...events.flat(),
    "END:VCALENDAR",
  ];
  return `${lines.map((line) => fold(line)).join("\r\n")}\r\n`;
}
