import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { describe, expect, test } from "vitest";

import type { TimetableEntry } from "#lib/gig/gig.types.js";
import { calendarFeed, escapeText } from "#lib/ical/server/ical.js";
import type { GigId } from "#lib/ids.js";
import { buildGigCalendarEvent } from "#lib/testing/calendarFixtures.js";

import { eventTimes, gigEvents } from "./ical";

const bandName = faker.music.artist();

const toICalendar = (...args: Parameters<typeof gigEvents>) =>
  calendarFeed(bandName, gigEvents(...args));

const now = Temporal.Instant.from("2026-10-28T12:00:00Z");
const options = {
  now,
  gigUrl: (id: GigId) => `https://gigs.example.org/gigs/${id}`,
  locale: "de",
  members: [],
} as const;

const de = getIntlayer("ical", "de");
const en = getIntlayer("ical", "en");
const newline = String.raw`\n`;
const tentative = (title: string) => de.tentative({ title });
const cancelled = (title: string) => de.cancelled({ title });
const plain = (title: string) => title;

const unfold = (feed: string) => feed.replaceAll("\r\n ", "").split("\r\n");

function eventLines(feed: string): string[] {
  const lines = unfold(feed);
  return lines.slice(lines.indexOf("BEGIN:VEVENT"), lines.indexOf("END:VEVENT") + 1);
}

const entry = (
  kind: TimetableEntry["kind"],
  start: string,
  end = "",
  label = "",
): Pick<TimetableEntry, "kind" | "start" | "end" | "label"> => ({ kind, start, end, label });

describe("toICalendar", () => {
  test("builds an empty calendar with its name and refresh interval", () => {
    const feed = toICalendar([], options);
    const lines = unfold(feed);

    expect(lines[0]).toBe("BEGIN:VCALENDAR");
    expect(lines).toContain(`X-WR-CALNAME:${escapeText(bandName)}`);
    expect(lines).toContain("PRODID:-//Gaffa//Gaffa//DE");
    expect(lines).toContain("REFRESH-INTERVAL;VALUE=DURATION:PT1H");
    expect(lines).toContain("TZID:Europe/Berlin");
    expect(lines).not.toContain("BEGIN:VEVENT");
    expect(feed.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  test("escapes the calendar name", () => {
    const lines = unfold(calendarFeed("Rock, Roll; Band", []));

    expect(lines).toContain(String.raw`X-WR-CALNAME:Rock\, Roll\; Band`);
  });

  test("writes a gig without times as an all-day event", () => {
    const gig = buildGigCalendarEvent({ date: "2026-11-15" });

    const lines = eventLines(toICalendar([gig], options));

    expect(lines).toContain(`UID:${gig.id}@gaffa`);
    expect(lines).toContain("DTSTAMP:20261028T120000Z");
    expect(lines).toContain("DTSTART;VALUE=DATE:20261115");
    expect(lines).toContain("DTEND;VALUE=DATE:20261116");
    expect(lines).toContain(`URL:https://gigs.example.org/gigs/${gig.id}`);
  });

  test("times a gig from its first entry to the end of the show or the curfew", () => {
    const gig = buildGigCalendarEvent({
      date: "2026-11-14",
      timetable: [
        entry("departure", "12:30"),
        entry("show", "21:30", "23:00"),
        entry("curfew", "23:30"),
      ],
    });

    const lines = eventLines(toICalendar([gig], options));

    expect(lines).toContain("DTSTART;TZID=Europe/Berlin:20261114T123000");
    expect(lines).toContain("DTEND;TZID=Europe/Berlin:20261114T233000");
  });

  test("describes the status, the tour and every timetable entry", () => {
    const tour = faker.lorem.words(2);
    const act = faker.lorem.words(2);
    const gig = buildGigCalendarEvent({
      tour: { name: tour, position: 2, count: 3 },
      timetable: [
        entry("departure", "12:30"),
        entry("support", "20:30", "", act),
        entry("show", "21:30", "23:00"),
      ],
    });

    const lines = eventLines(toICalendar([gig], options));

    const description = [
      de.status({ status: de.gigStatus[gig.status] }),
      de.tour({ name: tour, position: 2, count: 3 }),
      "",
      `12:30 ${de.timetableKind.departure}`,
      `20:30 ${de.timetableKind.support}: ${act}`,
      `21:30–23:00 ${de.timetableKind.show}`,
    ].join(newline);

    expect(lines).toContain(`DESCRIPTION:${description}`);
  });

  test("describes a gig in English for an English feed", () => {
    const tour = faker.lorem.words(2);
    const act = faker.lorem.words(2);
    const gig = buildGigCalendarEvent({
      status: "cancelled",
      title: faker.string.alpha(12),
      venue: null,
      tour: { name: tour, position: 2, count: 3 },
      timetable: [entry("departure", "12:30"), entry("support", "20:30", "", act)],
    });

    const lines = eventLines(toICalendar([gig], { ...options, locale: "en" }));

    expect(lines).toContain(`SUMMARY:${en.cancelled({ title: gig.title })}`);

    const description = [
      en.status({ status: en.gigStatus.cancelled }),
      en.tour({ name: tour, position: 2, count: 3 }),
      "",
      `12:30 ${en.timetableKind.departure}`,
      `20:30 ${en.timetableKind.support}: ${act}`,
    ].join(newline);

    expect(lines).toContain(`DESCRIPTION:${description}`);
  });

  test.for([
    { status: "pending", summary: tentative, ical: "TENTATIVE" },
    { status: "confirmed", summary: plain, ical: "CONFIRMED" },
    { status: "cancelled", summary: cancelled, ical: "CANCELLED" },
  ] as const)("marks a $status gig as $ical", ({ status, summary, ical }) => {
    const gig = buildGigCalendarEvent({ status, title: faker.string.alpha(12), venue: null });

    const lines = eventLines(toICalendar([gig], options));

    expect(lines).toContain(`STATUS:${ical}`);
    expect(lines).toContain(`SUMMARY:${summary(gig.title)}`);
  });

  test.for(["requested", "declined"] as const)("leaves %s gigs out", (status) => {
    const left = buildGigCalendarEvent({ status });
    const kept = buildGigCalendarEvent({ status: "confirmed" });

    const events = gigEvents([left, kept], options);

    expect(events).toStrictEqual(gigEvents([kept], options));
  });

  test("escapes text and folds long lines without splitting characters", () => {
    const gig = buildGigCalendarEvent({
      title: String.raw`Ölfässer, Bühne; Größe\Übergröße`,
      venue: {
        name: "Schräglage",
        address: "Hüttenstraße 1",
        postalCode: "01157",
        city: "Dresden",
      },
      timetable: [entry("other", "18:00", "", "Ä".repeat(80))],
    });

    const feed = toICalendar([gig], options);
    const lines = eventLines(feed);

    expect(lines).toContain(String.raw`SUMMARY:Ölfässer\, Bühne\; Größe\\Übergröße · Schräglage`);
    expect(lines).toContain(String.raw`LOCATION:Schräglage\, Hüttenstraße 1\, 01157 Dresden`);

    for (const line of feed.split("\r\n")) {
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    }

    expect(feed).not.toContain("�");
  });

  const word = faker.lorem.word();

  test.for([
    {
      name: "a carriage return",
      title: `${word}\rX-INJECTED:1`,
      summary: `${word}${newline}X-INJECTED:1`,
    },
    { name: "CRLF", title: `${word}\r\nX-INJECTED:1`, summary: `${word}${newline}X-INJECTED:1` },
    { name: "other control characters", title: `${word}\u0000\u0007\u007F`, summary: word },
  ])("escapes line breaks and drops control characters in $name", ({ title, summary }) => {
    const gig = buildGigCalendarEvent({ status: "confirmed", title, venue: null });

    const lines = unfold(toICalendar([gig], options));

    expect(lines).toContain(`SUMMARY:${summary}`);
    expect(lines.filter((line) => line.startsWith("X-INJECTED"))).toStrictEqual([]);
  });

  test("escapes a carriage return in a timetable label", () => {
    const gig = buildGigCalendarEvent({
      status: "confirmed",
      tour: null,
      timetable: [entry("other", "18:00", "", `${word}\rX-INJECTED:1`)],
    });

    const lines = unfold(toICalendar([gig], options));

    const description = [
      de.status({ status: de.gigStatus.confirmed }),
      "",
      `18:00 ${word}`,
      "X-INJECTED:1",
    ].join(newline);

    expect(lines).toContain(`DESCRIPTION:${description}`);
    expect(lines.filter((line) => line.startsWith("X-INJECTED"))).toStrictEqual([]);
  });

  test("ends every line with CRLF", () => {
    const feed = toICalendar([buildGigCalendarEvent({ title: faker.lorem.words() })], options);

    expect(feed.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/u);
  });
});

describe("eventTimes", () => {
  test.for([
    { name: "no times", timetable: [], expected: null },
    {
      name: "a show past midnight",
      timetable: [entry("getin", "18:00"), entry("show", "23:30", "01:00")],
      expected: { start: "18:00", end: "01:00", nextDay: true },
    },
    {
      name: "a start without an end",
      timetable: [entry("doors", "20:00")],
      expected: { start: "20:00", end: "21:00", nextDay: false },
    },
    {
      name: "a late start without an end",
      timetable: [entry("show", "23:30")],
      expected: { start: "23:30", end: "00:30", nextDay: true },
    },
    {
      name: "a curfew before the show end",
      timetable: [entry("show", "20:00", "22:30"), entry("curfew", "22:00")],
      expected: { start: "20:00", end: "22:30", nextDay: false },
    },
    {
      name: "an earlier entry listed after the show",
      timetable: [entry("show", "21:00", "22:30"), entry("getin", "17:00")],
      expected: { start: "17:00", end: "22:30", nextDay: false },
    },
    {
      name: "a teardown after midnight listed first",
      timetable: [
        entry("teardown", "00:30"),
        entry("getin", "17:00"),
        entry("show", "21:00", "22:30"),
      ],
      expected: { start: "17:00", end: "22:30", nextDay: false },
    },
    {
      name: "entries without a start",
      timetable: [entry("getin", ""), entry("soundcheck", "17:00")],
      expected: { start: "17:00", end: "18:00", nextDay: false },
    },
  ])("handles $name", ({ timetable, expected }) => {
    const times = eventTimes(timetable);

    expect(times).toStrictEqual(expected);
  });
});
