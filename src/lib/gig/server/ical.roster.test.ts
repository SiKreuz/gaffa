import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { describe, expect, test } from "vitest";

import { calendarFeed } from "#lib/ical/server/ical.js";
import type { GigId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { buildGigCalendarEvent } from "#lib/testing/calendarFixtures.js";
import { buildMember } from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import { gigEvents } from "./ical";

const toICalendar = (...args: Parameters<typeof gigEvents>) =>
  calendarFeed(faker.music.artist(), gigEvents(...args));

const options = {
  now: now(),
  gigUrl: (id: GigId) => `https://gigs.example.org/gigs/${id}`,
  locale: "de",
  members: [],
} as const;

const de = getIntlayer("ical", "de");
const en = getIntlayer("ical", "en");
const newline = String.raw`\n`;
const descriptionPrefix = "DESCRIPTION:";

function descriptionOf(feed: string): string[] | undefined {
  return feed
    .replaceAll("\r\n ", "")
    .split("\r\n")
    .find((line) => line.startsWith(descriptionPrefix))
    ?.slice(descriptionPrefix.length)
    .split(newline);
}

describe("toICalendar roster", () => {
  test("lists every member under their answer, open ones last, empty groups left out", () => {
    const [yes, alsoYes, open] = [buildMember(), buildMember(), buildMember()];
    const gig = buildGigCalendarEvent({
      status: "confirmed",
      tour: null,
      timetable: [{ kind: "show", start: "21:00", end: "", label: "" }],
      rsvps: [
        { userId: yes.id, answer: "yes" },
        { userId: alsoYes.id, answer: "yes" },
      ],
    });

    const feed = toICalendar([gig], { ...options, members: [yes, alsoYes, open] });

    expect(descriptionOf(feed)).toStrictEqual([
      de.status({ status: de.gigStatus.confirmed }),
      "",
      `21:00 ${de.timetableKind.show}`,
      "",
      de.whoIsIn,
      String.raw`✅ ${yes.name}\, ${alsoYes.name}`,
      `❔ ${open.name}`,
    ]);
  });

  test("lists declined members and heads the roster in English for an English feed", () => {
    const no = buildMember();
    const gig = buildGigCalendarEvent({
      status: "confirmed",
      tour: null,
      rsvps: [{ userId: no.id, answer: "no" }],
    });

    const feed = toICalendar([gig], { ...options, locale: "en", members: [no] });

    expect(descriptionOf(feed)).toStrictEqual([
      en.status({ status: en.gigStatus.confirmed }),
      "",
      en.whoIsIn,
      `❌ ${no.name}`,
    ]);
  });

  test("leaves out answers of people who are no longer members", () => {
    const member = buildMember();
    const removed = buildMember();
    const gig = buildGigCalendarEvent({
      status: "confirmed",
      tour: null,
      rsvps: [{ userId: removed.id, answer: "yes" }],
    });

    const feed = toICalendar([gig], { ...options, members: [member] });

    expect(descriptionOf(feed)).toStrictEqual([
      de.status({ status: de.gigStatus.confirmed }),
      "",
      de.whoIsIn,
      `❔ ${member.name}`,
    ]);
  });

  test("escapes commas and semicolons in names", () => {
    const member = buildMember({ name: "Anna, die; Erste" });
    const gig = buildGigCalendarEvent({
      tour: null,
      rsvps: [{ userId: member.id, answer: "yes" }],
    });

    const feed = toICalendar([gig], { ...options, members: [member] });

    expect(descriptionOf(feed)?.at(-1)).toBe(String.raw`✅ Anna\, die\; Erste`);
  });

  test("adds no roster without members", () => {
    const gig = buildGigCalendarEvent({
      status: "confirmed",
      tour: null,
      rsvps: [{ userId: fakeId("user"), answer: "yes" }],
    });

    const feed = toICalendar([gig], options);

    expect(descriptionOf(feed)).toStrictEqual([de.status({ status: de.gigStatus.confirmed })]);
  });
});
