import { faker } from "@faker-js/faker/locale/en";
import { getIntlayer } from "intlayer";
import { assert, describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import { gigLabel } from "#lib/gig/calendar.js";
import type { GigDetail } from "#lib/gig/gig.types.js";
import {
  buildGigBasics,
  buildGigDetail,
  buildGigTech,
  buildMember,
  buildVenue,
} from "#lib/testing/fixtures.js";

import { requestPlan, requestStatus, toRequestMessage } from "./request";
import type { RequestOptions } from "./request";

const de = getIntlayer("discord", "de");
const en = getIntlayer("discord", "en");

function pendingGig(overrides: Partial<GigDetail> = {}): GigDetail {
  return buildGigDetail({ basics: buildGigBasics({ status: "pending" }), ...overrides });
}

function options(overrides: Partial<RequestOptions> = {}): RequestOptions {
  return {
    locale: "de",
    gigUrl: faker.internet.url(),
    members: [],
    color: faker.number.int({ max: 16_777_215 }),
    ...overrides,
  };
}

function embedOf(gig: GigDetail, overrides: Partial<RequestOptions> = {}) {
  const [embed] = toRequestMessage(gig, options(overrides)).embeds;
  assert(embed);
  return embed;
}

function fieldOf(gig: GigDetail, name: string, overrides: Partial<RequestOptions> = {}) {
  return embedOf(gig, overrides).fields.find((field) => field.name === name)?.value;
}

describe("toRequestMessage", () => {
  test("asks the band whether they can play", () => {
    const gig = pendingGig({ venue: null });

    const message = toRequestMessage(gig, options());

    expect(message.content).toBe(
      `**${de.request.lead}:** ${de.request.question({ title: gig.basics.title })}`,
    );
  });

  test("asks in English when the locale is English", () => {
    const gig = pendingGig({ venue: null });

    const message = toRequestMessage(gig, options({ locale: "en" }));

    expect(message.content).toBe(
      `**${en.request.lead}:** ${en.request.question({ title: gig.basics.title })}`,
    );
  });

  test("names the venue in the question when the gig has one", () => {
    const venue = buildVenue();
    const gig = pendingGig({ venue });

    const message = toRequestMessage(gig, options());

    expect(message.content).toContain(gigLabel({ title: gig.basics.title, venue }));
  });

  test("stays silent by default", () => {
    const message = toRequestMessage(pendingGig(), options());

    expect(message.content).not.toContain("@everyone");
    expect(message.allowed_mentions).toStrictEqual({ parse: [] });
  });

  test("links the embed and its answer line to the RSVP block", () => {
    const gigUrl = faker.internet.url();

    const embed = embedOf(pendingGig(), { gigUrl });

    expect(embed.url).toBe(`${gigUrl}#rsvp`);
    expect(embed.description).toBe(`[${de.request.answer}](${gigUrl}#rsvp)`);
  });

  test("colours the embed in the brand color", () => {
    const color = faker.number.int({ max: 16_777_215 });

    const embed = embedOf(pendingGig(), { color });

    expect(embed.color).toBe(color);
  });

  test("shows the date and the answer-by date", () => {
    const gig = pendingGig({
      basics: buildGigBasics({ status: "pending", date: "2027-06-12", answerBy: "2027-05-17" }),
    });

    expect(fieldOf(gig, de.date)).toBe("Sa. 12.06.2027");
    expect(fieldOf(gig, de.request.answerBy)).toBe("Mo. 17.05.2027");
  });

  test("leaves out the answer-by date when none is set", () => {
    const gig = pendingGig({ basics: buildGigBasics({ status: "pending", answerBy: null }) });

    expect(fieldOf(gig, de.request.answerBy)).toBeUndefined();
  });

  test("shows the venue with a map link", () => {
    const venue = buildVenue();

    expect(fieldOf(pendingGig({ venue }), de.venue)).toContain(venue.name);
  });

  test("shows who is in, who is out and who has not answered", () => {
    const [yes, no, open] = [buildMember(), buildMember(), buildMember()];
    const gig = pendingGig({
      rsvps: [
        { userId: yes.id, answer: "yes", answeredBy: null },
        { userId: no.id, answer: "no", answeredBy: null },
      ],
    });

    const value = fieldOf(gig, de.whoIsIn, { members: [yes, no, open] });

    expect(value).toBe(`✅ ${yes.name}   ❌ ${no.name}   ❔ ${open.name}`);
  });

  test("names the picked sound engineers before who is in", () => {
    const [toni, mara] = [buildMember(), buildMember()];
    const gig = pendingGig({
      venue: null,
      tech: buildGigTech({ soundEngineers: [toni, mara] }),
    });

    const { fields } = embedOf(gig, { members: [buildMember()] });

    expect(fields.map(({ name }) => name).slice(-2)).toStrictEqual([de.soundEngineers, de.whoIsIn]);
    expect(fields.at(-2)?.value).toBe(`${toni.name}, ${mara.name}`);
  });

  test("says nothing about sound when the venue's engineer mixes", () => {
    const gig = pendingGig({ tech: buildGigTech({ houseEngineer: true }) });

    expect(fieldOf(gig, de.soundEngineers)).toBeUndefined();
  });

  test.for<[GigStatus, string]>([
    ["pending", de.gigStatus.pending],
    ["confirmed", de.gigStatus.confirmed],
    ["declined", de.gigStatus.declined],
  ])("names the %s status in the footer", ([status, label]) => {
    const gig = buildGigDetail({ basics: buildGigBasics({ status }) });

    expect(embedOf(gig).footer.text).toBe(`Gaffa · ${label}`);
  });
});

describe("requestStatus", () => {
  const config = { connected: true, requestPing: true };

  test("reports a pending request that was never posted", () => {
    const status = requestStatus({ status: "pending", requestAnnouncedAt: null }, config);

    expect(status).toStrictEqual({ kind: "unsent" });
  });

  test("reports the day a request was posted", () => {
    const requestAnnouncedAt = new Date("2027-05-03T16:42:00Z");

    const status = requestStatus({ status: "pending", requestAnnouncedAt }, config);

    expect(status).toStrictEqual({ kind: "sent", on: "2027-05-03" });
  });

  test.for<GigStatus>(["confirmed", "declined", "cancelled"])(
    "reports nothing for a %s gig",
    (status) => {
      expect(requestStatus({ status, requestAnnouncedAt: null }, config)).toBeNull();
    },
  );

  test("reports nothing without a webhook", () => {
    const gig = { status: "pending" as const, requestAnnouncedAt: null };

    expect(requestStatus(gig, { ...config, connected: false })).toBeNull();
  });

  test("reports nothing when request pings are off", () => {
    const gig = { status: "pending" as const, requestAnnouncedAt: null };

    expect(requestStatus(gig, { ...config, requestPing: false })).toBeNull();
  });
});

describe("requestPlan", () => {
  const on = { connected: true, requestPing: true, answerReminder: true, answerReminderDays: 2 };

  test("asks the band and reminds the given days ahead", () => {
    const plan = requestPlan(on);

    expect(plan).toStrictEqual({ reminderDays: 2 });
  });

  test("asks the band without a reminder when reminders are off", () => {
    const plan = requestPlan({ ...on, answerReminder: false });

    expect(plan).toStrictEqual({ reminderDays: null });
  });

  test.for([
    { connected: false, requestPing: true },
    { connected: true, requestPing: false },
  ])("does not ask the band for %o", (config) => {
    const plan = requestPlan({ ...on, ...config });

    expect(plan).toBeNull();
  });
});
