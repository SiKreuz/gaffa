import { faker } from "@faker-js/faker";
import { describe, expect, vi } from "vitest";
import { z } from "zod";

import { getGig, updateBasics } from "#lib/gig/server/gig.service.js";
import type { Db } from "#lib/server/db.js";
import { buildDiscordSettingsInput, buildGigBasicsInput, test } from "#lib/server/testing.js";
import { updateDiscordSettings } from "#lib/settings/server/settings.service.js";

import { sendAnswerReminders } from "./answerReminder.service";
import type { ReminderContext } from "./reminder.service";
import type { WebhookFetch } from "./webhook";

const now = new Date("2026-11-07T09:30:00Z");
const today = "2026-11-07";

function inDays(days: number): string {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const postedSchema = z.object({
  content: z.string(),
  embeds: z.array(z.object({ url: z.string() })),
});

type DiscordOverrides = NonNullable<Parameters<typeof buildDiscordSettingsInput>[0]>;

async function discordWith(db: Db, overrides: DiscordOverrides = {}, status = 204) {
  await updateDiscordSettings(
    db,
    buildDiscordSettingsInput({
      discordLocale: "de",
      discordPingEveryone: false,
      discordAnswerReminder: true,
      discordAnswerReminderDays: 2,
      ...overrides,
      discordWebhookUrl: faker.internet.url(),
    }),
  );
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

describe("sendAnswerReminders", () => {
  test("names who is still open and marks the reminder as sent", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    const member = await insertUser();
    const gig = await insertGig({ answerBy: inDays(2) });
    const { context, posted } = await discordWith(db);

    const result = await sendAnswerReminders(db, context);

    expect(result).toStrictEqual({ sent: 1, failed: 0 });
    expect(posted[0]?.content).toBe(`**Noch offen bis Mo. 09.11.2026:** ${member.name}`);
    expect(posted[0]?.embeds[0]?.url).toBe(`https://gigs.example.org/gigs/${gig.id}#rsvp`);
    expect((await getGig(db, gig.id))?.answerReminderSentAt).toStrictEqual(now);
  });

  test("sends nothing while no webhook is stored", async ({ db, insertGig, insertUser }) => {
    await insertUser();
    await insertGig({ answerBy: inDays(1) });
    const { context, fetch } = await discordWith(db);
    await updateDiscordSettings(db, buildDiscordSettingsInput({ discordWebhookUrl: "" }));

    const result = await sendAnswerReminders(db, context);

    expect(result).toBeUndefined();
    expect(fetch).not.toHaveBeenCalled();
  });

  test("reminds only once", async ({ db, insertGig, insertUser }) => {
    await insertUser();
    await insertGig({ answerBy: inDays(1) });
    const { context } = await discordWith(db);
    await sendAnswerReminders(db, context);

    const again = await sendAnswerReminders(db, context);

    expect(again).toStrictEqual({ sent: 0, failed: 0 });
  });

  test("uses the lead days from the settings", async ({ db, insertGig, insertUser }) => {
    await insertUser();
    await insertGig({ answerBy: inDays(5) });
    const { context } = await discordWith(db, { discordAnswerReminderDays: 5 });

    const result = await sendAnswerReminders(db, context);

    expect(result).toStrictEqual({ sent: 1, failed: 0 });
  });

  test("sends nothing while the answer reminder is switched off", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    await insertUser();
    await insertGig({ answerBy: inDays(1) });
    const { context, fetch } = await discordWith(db, { discordAnswerReminder: false });

    const result = await sendAnswerReminders(db, context);

    expect(result).toStrictEqual({ sent: 0, failed: 0 });
    expect(fetch).not.toHaveBeenCalled();
  });

  test("leaves the reminder unsent when Discord rejects the post", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    await insertUser();
    const gig = await insertGig({ answerBy: inDays(1) });
    const { context } = await discordWith(db, {}, 500);

    const result = await sendAnswerReminders(db, context);

    expect(result).toStrictEqual({ sent: 0, failed: 1 });
    expect((await getGig(db, gig.id))?.answerReminderSentAt).toBeNull();
  });

  test("pings everyone when the settings ask for it", async ({ db, insertGig, insertUser }) => {
    await insertUser();
    await insertGig({ answerBy: inDays(1) });
    const { context, posted } = await discordWith(db, { discordPingEveryone: true });

    await sendAnswerReminders(db, context);

    expect(posted[0]?.content.startsWith("@everyone ")).toBe(true);
  });
});

describe("a changed answer-by date", () => {
  test("reminds again after the answer-by date moves", async ({ db, insertGig, insertUser }) => {
    await insertUser();
    const gig = await insertGig({ answerBy: inDays(1) });
    const { context, fetch } = await discordWith(db);
    await sendAnswerReminders(db, context);

    await updateBasics(db, gig.id, buildGigBasicsInput({ date: gig.date, answerBy: inDays(2) }));
    await sendAnswerReminders(db, context);

    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("keeps the reminder when other basics change", async ({ db, insertGig, insertUser }) => {
    await insertUser();
    const answerBy = inDays(1);
    const gig = await insertGig({ answerBy });
    const { context } = await discordWith(db);
    await sendAnswerReminders(db, context);

    await updateBasics(db, gig.id, buildGigBasicsInput({ date: gig.date, answerBy }));

    expect((await getGig(db, gig.id))?.answerReminderSentAt).toStrictEqual(now);
  });
});
