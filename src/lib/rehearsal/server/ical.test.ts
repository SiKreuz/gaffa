import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { describe, expect, test } from "vitest";

import { calendarFeed } from "#lib/ical/server/ical.js";
import type { RehearsalId } from "#lib/ids.js";
import { buildMember } from "#lib/testing/fixtures.js";
import { buildRehearsal } from "#lib/testing/rehearsalFixtures.js";

import { rehearsalEvents } from "./ical";

const options = {
  now: Temporal.Instant.from("2026-11-14T12:00:00Z"),
  rehearsalUrl: (id: RehearsalId) => `https://gigs.example.org/rehearsals#rehearsal-${id}`,
  locale: "de",
  members: [],
} as const;

const de = getIntlayer("ical", "de");
const en = getIntlayer("ical", "en");
const word = getIntlayer("rehearsal", "de").rehearsal;
const newline = String.raw`\n`;

function eventLines(feed: string): string[] {
  const lines = feed.replaceAll("\r\n ", "").split("\r\n");
  return lines.slice(lines.indexOf("BEGIN:VEVENT"), lines.indexOf("END:VEVENT") + 1);
}

const feedOf = (...args: Parameters<typeof rehearsalEvents>) =>
  eventLines(calendarFeed(faker.music.artist(), rehearsalEvents(...args)));

describe("rehearsalEvents", () => {
  test("writes a rehearsal with its times, place and a uid apart from gigs", () => {
    const rehearsal = buildRehearsal({
      date: "2026-11-17",
      start: "19:00",
      end: "22:00",
      place: "Proberaum Hafen",
      notes: "",
    });

    const lines = feedOf([rehearsal], options);

    expect(lines).toStrictEqual([
      "BEGIN:VEVENT",
      `UID:rehearsal-${rehearsal.id}@gaffa`,
      "DTSTAMP:20261114T120000Z",
      "DTSTART;TZID=Europe/Berlin:20261117T190000",
      "DTEND;TZID=Europe/Berlin:20261117T220000",
      `SUMMARY:${word} · Proberaum Hafen`,
      "LOCATION:Proberaum Hafen",
      `URL:https://gigs.example.org/rehearsals#rehearsal-${rehearsal.id}`,
      "STATUS:CONFIRMED",
      "DESCRIPTION:",
      "END:VEVENT",
    ]);
  });

  test("ends a rehearsal over several days on its last day", () => {
    const rehearsal = buildRehearsal({
      date: "2026-11-13",
      endDate: "2026-11-15",
      start: "18:00",
      end: "16:00",
    });

    const lines = feedOf([rehearsal], options);

    expect(lines).toContain("DTSTART;TZID=Europe/Berlin:20261113T180000");
    expect(lines).toContain("DTEND;TZID=Europe/Berlin:20261115T160000");
  });

  test("marks a cancelled rehearsal as cancelled", () => {
    const rehearsal = buildRehearsal({ place: "", cancelled: true });

    const lines = feedOf([rehearsal], options);

    expect(lines).toContain(`SUMMARY:${de.cancelled({ title: word })}`);
    expect(lines).toContain("STATUS:CANCELLED");
    expect(lines.some((line) => line.startsWith("LOCATION:"))).toBe(false);
  });

  test("describes the note and everyone's answer", () => {
    const [yes, no, open] = [buildMember(), buildMember(), buildMember()];
    const rehearsal = buildRehearsal({
      notes: "Neue Setlist",
      rsvps: [
        { userId: yes.id, answer: "yes" },
        { userId: no.id, answer: "no" },
      ],
    });

    const lines = feedOf([rehearsal], { ...options, locale: "en", members: [yes, no, open] });

    expect(lines).toContain(
      `DESCRIPTION:${[
        "Neue Setlist",
        "",
        en.whoIsIn,
        `✅ ${yes.name}`,
        `❌ ${no.name}`,
        `❔ ${open.name}`,
      ].join(newline)}`,
    );
  });
});
