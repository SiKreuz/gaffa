import { faker } from "@faker-js/faker";
import { assert, describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import {
  buildGigAccommodation,
  buildGigBasics,
  buildGigDetail,
  buildGigHospitality,
  buildGigTravel,
  buildMember,
  buildTimetableEntry,
  buildVenue,
} from "#lib/testing/fixtures.js";

import { isDue, isRunTime, reminderWindowEnd, toDiscordMessage } from "./reminder";
import type { ReminderOptions } from "./reminder";

const today = "2026-11-07";

function inDays(days: number): string {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function gigIn(days: number, overrides: Partial<GigDetail> = {}): GigDetail {
  return buildGigDetail({ basics: buildGigBasics({ date: inDays(days) }), ...overrides });
}

function options(overrides: Partial<ReminderOptions> = {}): ReminderOptions {
  return {
    locale: "de",
    today,
    gigUrl: faker.internet.url(),
    members: [],
    test: false,
    ...overrides,
  };
}

function embedOf(gig: GigDetail, overrides: Partial<ReminderOptions> = {}) {
  const [embed] = toDiscordMessage(gig, options(overrides)).embeds;
  assert(embed);
  return embed;
}

function fieldOf(gig: GigDetail, name: string, overrides: Partial<ReminderOptions> = {}) {
  return embedOf(gig, overrides).fields.find((field) => field.name === name)?.value;
}

describe("isDue", () => {
  test.for([
    ["confirmed", 7, true],
    ["contracted", 0, true],
    ["confirmed", 3, true],
    ["confirmed", 8, false],
    ["confirmed", -1, false],
    ["inquiry", 7, false],
    ["option", 7, false],
    ["cancelled", 7, false],
    ["played", 0, false],
  ] as const satisfies [GigStatus, number, boolean][])(
    "%s in %i days is due: %s",
    ([status, days, due]) => {
      const gig = { date: inDays(days), status, announcedAt: null };

      expect(isDue(gig, today)).toBe(due);
    },
  );

  test("is not due once announced", () => {
    const gig = { date: inDays(3), status: "confirmed" as const, announcedAt: new Date() };

    expect(isDue(gig, today)).toBe(false);
  });
});

describe("reminderWindowEnd", () => {
  test("ends a week after today", () => {
    expect(reminderWindowEnd("2026-12-28")).toBe("2027-01-04");
  });
});

describe("isRunTime", () => {
  test.for([
    ["before 10:00 in Berlin", "2026-11-07T08:59:00Z", null, false],
    ["at 10:00 in Berlin", "2026-11-07T09:00:00Z", null, true],
    ["at 10:00 in Berlin in summer", "2026-07-07T08:00:00Z", null, true],
    ["after a run today", "2026-11-07T15:00:00Z", "2026-11-07", false],
    ["after a run yesterday", "2026-11-07T15:00:00Z", "2026-11-06", true],
  ] as const)("runs %s: %s", ([, now, lastRun, expected]) => {
    expect(isRunTime(new Date(now), lastRun)).toBe(expected);
  });
});

describe("toDiscordMessage", () => {
  test.for([
    [7, "de", "**In einer Woche:**"],
    [4, "de", "**In 4 Tagen:**"],
    [1, "de", "**Morgen:**"],
    [0, "de", "**Heute:**"],
    [7, "en", "**In one week:**"],
    [4, "en", "**In 4 days:**"],
    [1, "en", "**Tomorrow:**"],
  ] as const)("counts %i days in %s", ([days, locale, lead]) => {
    const gig = gigIn(days);

    const message = toDiscordMessage(gig, options({ locale }));

    expect(message.content).toBe(`${lead} ${gig.basics.title}`);
  });

  test("marks a test message", () => {
    const gig = gigIn(7);

    const message = toDiscordMessage(gig, options({ test: true }));

    expect(message.content).toBe(`🧪 Test · **In einer Woche:** ${gig.basics.title}`);
  });

  test("links the title to the gig in the brand colour and mentions nobody", () => {
    const venue = buildVenue();
    const gig = gigIn(7, { venue });
    const gigUrl = faker.internet.url();

    const message = toDiscordMessage(gig, options({ gigUrl }));

    expect(message.allowed_mentions).toStrictEqual({ parse: [] });
    expect(message.embeds[0]).toMatchObject({
      title: `${gig.basics.title} · ${venue.name}`,
      url: gigUrl,
      color: 9_649_539,
      footer: { text: "GigOrga · Bestätigt" },
    });
  });

  test("leaves out empty sections", () => {
    const gig = gigIn(4);

    const names = embedOf(gig).fields.map((field) => field.name);

    expect(names).toStrictEqual(["Datum"]);
  });

  test("lists every section of a filled gig in order", () => {
    const gig = gigIn(7, {
      venue: buildVenue(),
      timetable: [buildTimetableEntry()],
      travel: buildGigTravel({ distanceKm: 185, durationMin: 130 }),
      accommodation: buildGigAccommodation({
        accommodationType: "hotel",
        accommodationName: faker.company.name(),
      }),
      hospitality: buildGigHospitality({ catering: true }),
    });

    const names = embedOf(gig, { members: [buildMember()] }).fields.map((field) => field.name);

    expect(names).toStrictEqual([
      "Datum",
      "Venue",
      "Ablauf",
      "Fahrt",
      "Übernachtung",
      "Catering",
      "Dabei?",
    ]);
  });

  test("names the English sections", () => {
    const gig = gigIn(7, {
      venue: buildVenue(),
      timetable: [buildTimetableEntry()],
      travel: buildGigTravel({ distanceKm: 185, durationMin: 130 }),
      accommodation: buildGigAccommodation({ accommodationType: "hotel" }),
      hospitality: buildGigHospitality({ catering: true }),
    });

    const embed = embedOf(gig, { locale: "en", members: [buildMember()] });

    expect(embed.fields.map((field) => field.name)).toStrictEqual([
      "Date",
      "Venue",
      "Schedule",
      "Drive",
      "Accommodation",
      "Catering",
      "Who's in?",
    ]);
    expect(embed.footer.text).toBe("GigOrga · Confirmed");
  });

  test("formats the date for the locale", () => {
    const gig = buildGigDetail({ basics: buildGigBasics({ date: "2026-11-14" }) });

    expect(fieldOf(gig, "Datum")).toBe("Sa. 14.11.2026");
    expect(fieldOf(gig, "Date", { locale: "en" })).toBe("Sat, 11/14/2026");
  });

  test("shows the venue address with a map link", () => {
    const venue = buildVenue();
    const gig = gigIn(7, { venue });
    const place = `${venue.name}, ${venue.address}, ${venue.city}`;

    const value = fieldOf(gig, "Venue");

    expect(value).toBe(
      `${place} · [Karte](https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)})`,
    );
  });

  test("lays out the timetable as a code block with pinned fixed times and support names", () => {
    const act = faker.music.artist();
    const gig = gigIn(7, {
      timetable: [
        buildTimetableEntry({ kind: "departure", start: "14:00" }),
        buildTimetableEntry({ kind: "getin", start: "16:30", fixed: true }),
        buildTimetableEntry({ kind: "doors", start: "" }),
        buildTimetableEntry({ kind: "support", start: "20:15", label: act }),
        buildTimetableEntry({ kind: "show", start: "21:30", end: "23:00" }),
      ],
    });

    const value = fieldOf(gig, "Ablauf");

    const width = `Support · ${act}`.length;
    expect(value).toBe(
      [
        "```",
        `14:00  ${"Abfahrt".padEnd(width)}`,
        `16:30  ${"Get-in".padEnd(width)}  📌`,
        `20:15  Support · ${act}`,
        `21:30  ${"Show".padEnd(width)}`,
        "```",
      ]
        .map((line) => line.trimEnd())
        .join("\n"),
    );
  });

  test("shows the drive with distance and duration", () => {
    const gig = gigIn(7, { travel: buildGigTravel({ distanceKm: 184.6, durationMin: 130 }) });

    expect(fieldOf(gig, "Fahrt")).toBe("185 km · 2 h 10 min");
  });

  test.for([
    ["hotel", "Ibis Aachen", "Ibis Aachen"],
    ["guesthouse", "", "Pension"],
  ] as const)("shows %s accommodation as %s", ([accommodationType, name, expected]) => {
    const gig = gigIn(7, {
      accommodation: buildGigAccommodation({ accommodationType, accommodationName: name }),
    });

    expect(fieldOf(gig, "Übernachtung")).toBe(expected);
  });

  test("leaves out accommodation that is not needed", () => {
    const gig = gigIn(7, {
      accommodation: buildGigAccommodation({ accommodationType: "none" }),
    });

    expect(fieldOf(gig, "Übernachtung")).toBeUndefined();
  });

  test("groups the members by their answer and leaves out empty groups", () => {
    const [yes, alsoYes, open] = [buildMember(), buildMember(), buildMember()];
    const gig = gigIn(7, {
      rsvps: [
        { userId: yes.id, answer: "yes" },
        { userId: alsoYes.id, answer: "yes" },
      ],
    });

    const value = fieldOf(gig, "Dabei?", { members: [yes, alsoYes, open] });

    expect(value).toBe(`✅ ${yes.name}, ${alsoYes.name}   ❔ ${open.name}`);
  });

  test("lists declined members", () => {
    const [no] = [buildMember()];
    const gig = gigIn(7, { rsvps: [{ userId: no.id, answer: "no" }] });

    expect(fieldOf(gig, "Dabei?", { members: [no] })).toBe(`❌ ${no.name}`);
  });
});
