import { faker } from "@faker-js/faker";
import { getIntlayer } from "intlayer";
import { assert, describe, expect, test } from "vitest";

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

import { mentionOf, toDiscordMessage } from "./reminder";
import type { ReminderOptions } from "./reminder";

const today = "2026-11-07";
const de = getIntlayer("discord", "de");
const en = getIntlayer("discord", "en");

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
    pingEveryone: false,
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

describe("mentionOf", () => {
  test("mentions nobody by default", () => {
    expect(mentionOf(false)).toStrictEqual({ prefix: "", allowedMentions: { parse: [] } });
  });

  test("pings everyone when asked to", () => {
    expect(mentionOf(true)).toStrictEqual({
      prefix: "@everyone ",
      allowedMentions: { parse: ["everyone"] },
    });
  });
});

describe("toDiscordMessage", () => {
  test.for<[number, ReminderOptions["locale"], string]>([
    [7, "de", de.inAWeek],
    [4, "de", de.inDays({ count: 4 })],
    [14, "de", de.inDays({ count: 14 })],
    [1, "de", de.tomorrow],
    [0, "de", de.today],
    [7, "en", en.inAWeek],
    [4, "en", en.inDays({ count: 4 })],
    [1, "en", en.tomorrow],
  ])("counts %i days in %s", ([days, locale, lead]) => {
    const gig = gigIn(days);

    const message = toDiscordMessage(gig, options({ locale }));

    expect(message.content).toBe(`**${lead}:** ${gig.basics.title}`);
  });

  test("marks a test message", () => {
    const gig = gigIn(7);

    const message = toDiscordMessage(gig, options({ test: true }));

    expect(message.content).toBe(`${de.test} · **${de.inAWeek}:** ${gig.basics.title}`);
  });

  test("pings everyone ahead of the lead when the settings ask for it", () => {
    const gig = gigIn(7);

    const message = toDiscordMessage(gig, options({ pingEveryone: true }));

    expect(message.content).toBe(`@everyone **${de.inAWeek}:** ${gig.basics.title}`);
    expect(message.allowed_mentions).toStrictEqual({ parse: ["everyone"] });
  });

  test("keeps a test message silent even when everyone would be pinged", () => {
    const gig = gigIn(7);

    const message = toDiscordMessage(gig, options({ pingEveryone: true, test: true }));

    expect(message.content).toBe(`${de.test} · **${de.inAWeek}:** ${gig.basics.title}`);
    expect(message.allowed_mentions).toStrictEqual({ parse: [] });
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
      footer: { text: `GigOrga · ${de.gigStatus.confirmed}` },
    });
  });

  test("leaves out empty sections", () => {
    const gig = gigIn(4);

    const names = embedOf(gig).fields.map((field) => field.name);

    expect(names).toStrictEqual([de.date]);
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
      de.date,
      de.venue,
      de.timetable,
      de.drive,
      de.accommodation,
      de.catering,
      de.whoIsIn,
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
      en.date,
      en.venue,
      en.timetable,
      en.drive,
      en.accommodation,
      en.catering,
      en.whoIsIn,
    ]);
    expect(embed.footer.text).toBe(`GigOrga · ${en.gigStatus.confirmed}`);
  });

  test("formats the date for the locale", () => {
    const gig = buildGigDetail({ basics: buildGigBasics({ date: "2026-11-14" }) });

    expect(fieldOf(gig, de.date)).toBe("Sa. 14.11.2026");
    expect(fieldOf(gig, en.date, { locale: "en" })).toBe("Sat, 11/14/2026");
  });

  test("shows the venue address with a map link", () => {
    const venue = buildVenue();
    const gig = gigIn(7, { venue });
    const place = `${venue.name}, ${venue.address}, ${venue.city}`;

    const value = fieldOf(gig, de.venue);

    expect(value).toBe(
      `${place} · [${de.map}](https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)})`,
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

    const value = fieldOf(gig, de.timetable);

    const width = `${de.timetableKind.support} · ${act}`.length;
    expect(value).toBe(
      [
        "```",
        `14:00  ${de.timetableKind.departure.padEnd(width)}`,
        `16:30  ${de.timetableKind.getin.padEnd(width)}  📌`,
        `20:15  ${de.timetableKind.support} · ${act}`,
        `21:30  ${de.timetableKind.show.padEnd(width)}`,
        "```",
      ]
        .map((line) => line.trimEnd())
        .join("\n"),
    );
  });

  test("shows the drive with distance and duration", () => {
    const gig = gigIn(7, { travel: buildGigTravel({ distanceKm: 184.6, durationMin: 130 }) });

    expect(fieldOf(gig, de.drive)).toBe("185 km · 2 h 10 min");
  });

  test("shows a named accommodation by its name", () => {
    const name = faker.company.name();
    const gig = gigIn(7, {
      accommodation: buildGigAccommodation({ accommodationType: "hotel", accommodationName: name }),
    });

    expect(fieldOf(gig, de.accommodation)).toBe(name);
  });

  test("shows an unnamed accommodation by its type", () => {
    const gig = gigIn(7, {
      accommodation: buildGigAccommodation({
        accommodationType: "guesthouse",
        accommodationName: "",
      }),
    });

    expect(fieldOf(gig, de.accommodation)).toBe(de.accommodationType.guesthouse);
  });

  test("leaves out accommodation that is not needed", () => {
    const gig = gigIn(7, {
      accommodation: buildGigAccommodation({ accommodationType: "none" }),
    });

    expect(fieldOf(gig, de.accommodation)).toBeUndefined();
  });

  test("groups the members by their answer and leaves out empty groups", () => {
    const [yes, alsoYes, open] = [buildMember(), buildMember(), buildMember()];
    const gig = gigIn(7, {
      rsvps: [
        { userId: yes.id, answer: "yes", answeredBy: null },
        { userId: alsoYes.id, answer: "yes", answeredBy: null },
      ],
    });

    const value = fieldOf(gig, de.whoIsIn, { members: [yes, alsoYes, open] });

    expect(value).toBe(`✅ ${yes.name}, ${alsoYes.name}   ❔ ${open.name}`);
  });

  test("lists declined members", () => {
    const [no] = [buildMember()];
    const gig = gigIn(7, { rsvps: [{ userId: no.id, answer: "no", answeredBy: null }] });

    expect(fieldOf(gig, de.whoIsIn, { members: [no] })).toBe(`❌ ${no.name}`);
  });
});
