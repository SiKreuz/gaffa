import { faker } from "@faker-js/faker";
import { getIntlayer } from "intlayer";
import { assert, describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import { buildGigBasics, buildGigDetail, buildMember, buildVenue } from "#lib/testing/fixtures.js";

import {
  answerReminderFor,
  answerReminderSchedule,
  isAnswerReminderDue,
  openNames,
  toAnswerReminderMessage,
} from "./answerReminder";
import type { AnswerReminderCandidate, AnswerReminderOptions } from "./answerReminder";
import type { AnswerReminderSchedule } from "./discord.types";

const today = "2026-11-07";
const [lena, tim] = [buildMember(), buildMember()];
const members = [lena, tim];
const lenaIn: MemberRsvp = { userId: lena.id, answer: "yes" };
const timOut: MemberRsvp = { userId: tim.id, answer: "no" };

function candidate(overrides: Partial<AnswerReminderCandidate> = {}): AnswerReminderCandidate {
  return {
    status: "pending",
    answerBy: "2026-11-09",
    answerReminderSentAt: null,
    rsvps: [lenaIn],
    ...overrides,
  };
}

describe("openNames", () => {
  test("names the members without an answer, in member order", () => {
    const names = openNames(members, [timOut]);

    expect(names).toStrictEqual([lena.name]);
  });

  test("is empty when everyone answered", () => {
    const names = openNames(members, [lenaIn, timOut]);

    expect(names).toStrictEqual([]);
  });
});

describe("isAnswerReminderDue", () => {
  test.for<[string, Partial<AnswerReminderCandidate>, boolean]>([
    ["the answer-by date is as far away as the lead days", {}, true],
    ["the answer-by date is today", { answerBy: today }, true],
    ["the answer-by date is further away", { answerBy: "2026-11-10" }, false],
    ["the answer-by date has passed", { answerBy: "2026-11-06" }, false],
    ["there is no answer-by date", { answerBy: null }, false],
    ["the reminder was already sent", { answerReminderSentAt: new Date() }, false],
    ["everyone answered", { rsvps: [lenaIn, timOut] }, false],
  ])("is %s → %s", ([, overrides, due]) => {
    expect(isAnswerReminderDue(candidate(overrides), members, today, 2)).toBe(due);
  });

  test.for<GigStatus>(["confirmed", "declined", "cancelled"])(
    "is never due for a %s gig",
    (status) => {
      expect(isAnswerReminderDue(candidate({ status }), members, today, 2)).toBe(false);
    },
  );
});

const beforeRun = new Date("2026-11-07T07:00:00Z");
const afterRun = new Date("2026-11-07T10:00:00Z");

describe("answerReminderSchedule", () => {
  test.for<[string, string, Date, AnswerReminderSchedule | null]>([
    ["the lead days ahead", "2026-11-20", afterRun, { kind: "planned", on: "2026-11-18" }],
    ["today before the run", "2026-11-08", beforeRun, { kind: "planned", on: today }],
    ["tomorrow after the run", "2026-11-08", afterRun, { kind: "planned", on: "2026-11-08" }],
    ["today on the answer-by day", today, beforeRun, { kind: "planned", on: today }],
    ["nothing on the answer-by day after the run", today, afterRun, null],
    ["nothing after the answer-by date", "2026-11-06", beforeRun, null],
  ])("plans %s", ([, due, now, expected]) => {
    const schedule = answerReminderSchedule(candidate({ answerBy: due }), members, now, 2);

    expect(schedule).toStrictEqual(expected);
  });

  test("reports the day the reminder went out, even after everyone answered", () => {
    const answerReminderSentAt = new Date("2026-11-05T10:00:00Z");
    const gig = candidate({ answerReminderSentAt, rsvps: [lenaIn, timOut] });

    const schedule = answerReminderSchedule(gig, members, beforeRun, 2);

    expect(schedule).toStrictEqual({ kind: "sent", on: "2026-11-05" });
  });

  test.for<[string, Partial<AnswerReminderCandidate>]>([
    ["the gig is no longer pending", { status: "confirmed" }],
    ["there is no answer-by date", { answerBy: null }],
    ["everyone answered", { answerBy: "2026-11-20", rsvps: [lenaIn, timOut] }],
  ])("plans nothing when %s", ([, overrides]) => {
    expect(answerReminderSchedule(candidate(overrides), members, beforeRun, 2)).toBeNull();
  });
});

describe("answerReminderFor", () => {
  test("plans nothing while the answer reminder is off", () => {
    const gig = buildGigDetail({
      basics: buildGigBasics({ status: "pending", answerBy: "2026-11-20" }),
    });

    expect(answerReminderFor(gig, members, beforeRun, null)).toBeNull();
  });

  test("plans the reminder of a pending gig with open answers", () => {
    const gig = buildGigDetail({
      basics: buildGigBasics({ status: "pending", answerBy: "2026-11-20" }),
      rsvps: [],
      answerReminderSentAt: null,
    });

    expect(answerReminderFor(gig, members, beforeRun, 2)).toStrictEqual({
      kind: "planned",
      on: "2026-11-18",
    });
  });
});

const de = getIntlayer("discord", "de");
const en = getIntlayer("discord", "en");
const answerBy = "2026-11-09";

function pendingGig(overrides: Partial<GigDetail> = {}): GigDetail {
  return buildGigDetail({
    basics: buildGigBasics({ status: "pending", answerBy }),
    rsvps: [{ userId: lena.id, answer: "yes", answeredBy: null }],
    ...overrides,
  });
}

function messageOptions(overrides: Partial<AnswerReminderOptions> = {}): AnswerReminderOptions {
  return {
    locale: "de",
    gigUrl: faker.internet.url(),
    members,
    pingEveryone: false,
    ...overrides,
  };
}

describe("toAnswerReminderMessage", () => {
  test("names who is still open until the answer-by date", () => {
    const message = toAnswerReminderMessage(pendingGig(), messageOptions());

    expect(message.content).toBe(
      `**${de.answerReminder.lead({ date: "Mo. 09.11.2026" })}** ${tim.name}`,
    );
    expect(message.allowed_mentions).toStrictEqual({ parse: [] });
  });

  test("pings everyone when the settings ask for it", () => {
    const message = toAnswerReminderMessage(pendingGig(), messageOptions({ pingEveryone: true }));

    expect(message.content.startsWith("@everyone **")).toBe(true);
    expect(message.allowed_mentions).toStrictEqual({ parse: ["everyone"] });
  });

  test("speaks English when the Discord language is English", () => {
    const message = toAnswerReminderMessage(pendingGig(), messageOptions({ locale: "en" }));

    expect(message.content).toBe(
      `**${en.answerReminder.lead({ date: "Mon, 11/09/2026" })}** ${tim.name}`,
    );
  });

  test("links the embed to the answers on the gig page", () => {
    const venue = buildVenue();
    const gig = pendingGig({ venue });
    const gigUrl = faker.internet.url();

    const [embed] = toAnswerReminderMessage(gig, messageOptions({ gigUrl })).embeds;

    assert(embed);
    expect(embed).toMatchObject({
      title: `${gig.basics.title} · ${venue.name}`,
      url: `${gigUrl}#rsvp`,
      color: 9_649_539,
      footer: { text: `GigOrga · ${de.answerReminder.footer}` },
    });
  });

  test("shows the date, the venue, the roster and a link to answer", () => {
    const gigUrl = faker.internet.url();

    const [embed] = toAnswerReminderMessage(
      pendingGig({ venue: buildVenue() }),
      messageOptions({ gigUrl }),
    ).embeds;

    assert(embed);
    expect(embed.fields.map((field) => field.name)).toStrictEqual([de.date, de.venue, de.whoIsIn]);
    expect(embed.description).toBe(`[${de.request.answer}](${gigUrl}#rsvp)`);
  });
});
