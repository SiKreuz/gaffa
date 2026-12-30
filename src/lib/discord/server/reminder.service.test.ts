import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect, vi } from "vitest";
import { z } from "zod";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import { toDate, toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { buildBrandingInput, buildGigBasicsInput, test } from "#lib/server/testing.js";
import { setDiscordWebhookUrl, updateBranding } from "#lib/settings/server/settings.service.js";
import { fakeId } from "#lib/testing/ids.js";

import { saveDiscordSettings } from "./fakeDiscord";
import type { DiscordSettings } from "./fakeDiscord";
import { announceGig, listDueGigs, sendReminders, sendTestReminder } from "./reminder.service";
import type { ReminderContext } from "./reminder.service";
import type { WebhookFetch } from "./webhook";

const now = Temporal.Instant.from("2026-11-07T09:30:00Z");
const today = "2026-11-07";
const day = toDay(today);

function inDays(days: number): string {
  return toDay(today).add({ days }).toString();
}

const fieldSchema = z.object({ name: z.string(), value: z.string() });

const postedSchema = z.object({
  content: z.string(),
  embeds: z.array(z.object({ url: z.string(), color: z.number(), fields: z.array(fieldSchema) })),
});

function fakeClient(status = 204) {
  const posted: z.output<typeof postedSchema>[] = [];
  const fetch = vi.fn<WebhookFetch>((_url, init) => {
    posted.push(postedSchema.parse(JSON.parse(z.string().parse(init.body))));
    return Promise.resolve(new Response(null, { status }));
  });
  const context: ReminderContext = {
    client: { fetch, wait: () => Promise.resolve() },
    now,
    gigUrl: (id) => `https://gigs.example.org/gigs/${id}`,
  };
  return { context, posted, fetch };
}

async function fakeDiscord(db: Db, status = 204) {
  const url = faker.internet.url();
  await setDiscordWebhookUrl(db, url);
  return { ...fakeClient(status), url };
}

async function discordWith(db: Db, overrides: Partial<DiscordSettings>) {
  const url = faker.internet.url();
  await saveDiscordSettings(db, { discordLocale: "de", ...overrides, discordWebhookUrl: url });
  return { ...fakeClient(), url };
}

describe("listDueGigs", () => {
  test("lists confirmed gigs of the coming week that are not announced", async ({
    db,
    insertGig,
  }) => {
    const confirmed = await insertGig({ status: "confirmed", date: inDays(7) });
    const confirmedToday = await insertGig({ status: "confirmed", date: today });
    await insertGig({ status: "confirmed", date: inDays(8) });
    await insertGig({ status: "confirmed", date: inDays(-1) });
    await insertGig({ status: "pending", date: inDays(3) });
    await insertGig({ status: "declined", date: inDays(3) });
    await insertGig({ status: "cancelled", date: inDays(3) });

    const due = await listDueGigs(db, day, 7);

    expect(due.map((gig) => gig.id).toSorted()).toStrictEqual(
      [confirmed.id, confirmedToday.id].toSorted(),
    );
  });
});

describe("sendReminders", () => {
  test("posts a due gig to the stored webhook and marks it announced", async ({
    db,
    insertGig,
  }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(7) });
    const { context, posted, fetch, url } = await fakeDiscord(db);

    const result = await sendReminders(db, context);

    expect(fetch).toHaveBeenCalledWith(url, expect.anything());
    expect(result).toStrictEqual({ sent: 1, failed: 0 });
    expect(posted[0]?.content).toBe(`**In einer Woche:** ${gig.title}`);
    expect(posted[0]?.embeds[0]?.url).toBe(`https://gigs.example.org/gigs/${gig.id}`);
    expect((await getGig(db, gig.id))?.announcedAt).toStrictEqual(toDate(now));
  });

  test("colours the reminder in the band's brand color", async ({ db, insertGig }) => {
    await insertGig({ status: "confirmed", date: inDays(7) });
    await updateBranding(db, buildBrandingInput({ brandColor: "#2e8b57" }));
    const { context, posted } = await fakeDiscord(db);

    await sendReminders(db, context);

    expect(posted[0]?.embeds[0]?.color).toBe(3_050_327);
  });

  test("posts gigs as far ahead as the reminder days in the settings", async ({
    db,
    insertGig,
  }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(14) });
    await insertGig({ status: "confirmed", date: inDays(15) });
    const { context, posted } = await discordWith(db, { discordReminderDays: 14 });

    const result = await sendReminders(db, context);

    expect(result).toStrictEqual({ sent: 1, failed: 0 });
    expect(posted[0]?.content).toBe(`**In 14 Tagen:** ${gig.title}`);
  });

  test("sends nothing while no webhook is stored", async ({ db, insertGig }) => {
    await insertGig({ status: "confirmed", date: inDays(3) });
    const { context, fetch } = fakeClient();

    const result = await sendReminders(db, context);

    expect(result).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
  });

  test("does not post an announced gig again", async ({ db, insertGig }) => {
    await insertGig({ status: "confirmed", date: inDays(3) });
    await sendReminders(db, (await fakeDiscord(db)).context);
    const again = await fakeDiscord(db);

    const result = await sendReminders(db, again.context);

    expect(result).toStrictEqual({ sent: 0, failed: 0 });
    expect(again.fetch).not.toHaveBeenCalled();
  });

  test("leaves a gig unannounced when Discord rejects the post", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(3) });
    const { context } = await fakeDiscord(db, 500);

    const result = await sendReminders(db, context);

    expect(result).toStrictEqual({ sent: 0, failed: 1 });
    expect((await getGig(db, gig.id))?.announcedAt).toBeNull();
  });

  test("writes in the Discord language from the settings", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(7) });
    const { context, posted } = await discordWith(db, {
      discordLocale: "en",
      discordReminderDays: 7,
    });

    await sendReminders(db, context);

    expect(posted[0]?.content).toBe(`**In one week:** ${gig.title}`);
  });

  test("lists the active members under who's in", async ({ db, insertGig, insertUser }) => {
    await insertGig({ status: "confirmed", date: inDays(7) });
    const member = await insertUser();
    const { context, posted } = await fakeDiscord(db);

    await sendReminders(db, context);

    const fields = posted[0]?.embeds[0]?.fields;
    assert(fields);

    expect(fields.find((field) => field.name === "Dabei?")?.value).toBe(`❔ ${member.name}`);
  });

  test("announces a gig again after its date changes", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(3) });
    const { context, fetch } = await fakeDiscord(db);
    await sendReminders(db, context);
    await updateBasics(db, gig.id, buildGigBasicsInput({ date: inDays(5) }));

    const result = await sendReminders(db, context);

    expect(result).toStrictEqual({ sent: 1, failed: 0 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("keeps the announcement when other basics change", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(3) });
    const { context } = await fakeDiscord(db);
    await sendReminders(db, context);

    await updateBasics(db, gig.id, buildGigBasicsInput({ date: gig.date }));

    expect((await getGig(db, gig.id))?.announcedAt).toStrictEqual(toDate(now));
  });
});

describe("sendTestReminder", () => {
  test("posts the next confirmed gig as a test without marking it announced", async ({
    db,
    insertGig,
  }) => {
    await insertGig({ status: "confirmed", date: inDays(30) });
    await insertGig({ status: "pending", date: inDays(2) });
    await insertGig({ status: "confirmed", date: inDays(-2) });
    const next = await insertGig({ status: "confirmed", date: inDays(12) });
    const { context, posted } = await fakeDiscord(db);

    const result = await sendTestReminder(db, context);

    expect(result).toStrictEqual({ ok: true });
    expect(posted[0]?.content).toBe(`🧪 Test · **In 12 Tagen:** ${next.title}`);
    expect((await getGig(db, next.id))?.announcedAt).toBeNull();
  });

  test("reports when no confirmed gig lies ahead", async ({ db, insertGig }) => {
    await insertGig({ status: "pending", date: inDays(3) });
    const { context, fetch } = await fakeDiscord(db);

    const result = await sendTestReminder(db, context);

    expect(result).toStrictEqual({ ok: false, message: "noUpcomingGig" });
    expect(fetch).not.toHaveBeenCalled();
  });

  test("reports when Discord rejects the post", async ({ db, insertGig }) => {
    await insertGig({ status: "confirmed", date: inDays(3) });
    const { context } = await fakeDiscord(db, 401);

    const result = await sendTestReminder(db, context);

    expect(result).toStrictEqual({ ok: false, message: "discordFailed" });
  });
});

describe("announceGig", () => {
  test("posts an announced gig again and moves its mark", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(3) });
    await sendReminders(db, {
      ...(await fakeDiscord(db)).context,
      now: Temporal.Instant.from("2026-11-06T09:00:00Z"),
    });
    const { context, posted } = await fakeDiscord(db);

    const result = await announceGig(db, gig.id, context);

    expect(result).toStrictEqual({ ok: true });
    expect(posted[0]?.content).toBe(`**In 3 Tagen:** ${gig.title}`);
    expect((await getGig(db, gig.id))?.announcedAt).toStrictEqual(toDate(now));
  });

  test("reports when Discord rejects the post", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(3) });
    const { context } = await fakeDiscord(db, 500);

    const result = await announceGig(db, gig.id, context);

    expect(result).toStrictEqual({ ok: false, message: "discordFailed" });
    expect((await getGig(db, gig.id))?.announcedAt).toBeNull();
  });

  test.for(["pending", "declined", "cancelled"] as const)(
    "refuses to announce a %s gig",
    async (status, { db, insertGig }) => {
      const gig = await insertGig({ status, date: inDays(3) });
      const { context, fetch } = await fakeDiscord(db);

      const result = await announceGig(db, gig.id, context);

      expect(result).toStrictEqual({ ok: false, message: "notAnnounceable" });
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  test("refuses to announce a past gig", async ({ db, insertGig }) => {
    const gig = await insertGig({ status: "confirmed", date: inDays(-1) });
    const { context, fetch } = await fakeDiscord(db);

    const result = await announceGig(db, gig.id, context);

    expect(result).toStrictEqual({ ok: false, message: "notAnnounceable" });
    expect(fetch).not.toHaveBeenCalled();
  });

  test("returns undefined for an unknown gig", async ({ db }) => {
    const { context, fetch } = await fakeDiscord(db);

    const result = await announceGig(db, fakeId("gig"), context);

    expect(result).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
  });
});
