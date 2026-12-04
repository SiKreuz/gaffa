import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, vi } from "vitest";

import { toDay } from "#lib/server/clock.js";
import type { Db } from "#lib/server/db.js";
import { test } from "#lib/server/testing.js";

import { saveDiscordSettings } from "./fakeDiscord";
import { runDiscordJobs } from "./jobs";
import type { ReminderContext } from "./reminder.service";
import type { WebhookFetch } from "./webhook";

const now = Temporal.Instant.from("2026-11-07T09:30:00Z");
const today = "2026-11-07";

function client(status: number) {
  const fetch = vi.fn<WebhookFetch>(() => Promise.resolve(new Response(null, { status })));
  const context: ReminderContext = {
    client: { fetch, wait: () => Promise.resolve() },
    now,
    gigUrl: (id) => `https://gigs.example.org/gigs/${id}`,
  };
  return { context, fetch };
}

async function discordWith(db: Db, webhookUrl = faker.internet.url()) {
  await saveDiscordSettings(db, {
    discordWebhookUrl: webhookUrl,
    discordReminderDays: 7,
    discordAnswerReminder: true,
    discordAnswerReminderDays: 2,
  });
}

describe("runDiscordJobs", () => {
  test("posts the gig reminders and the answer reminders and finishes the day", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    await insertUser();
    await insertGig({ status: "confirmed", date: toDay(today).add({ days: 7 }).toString() });
    await insertGig({ status: "pending", answerBy: toDay(today).add({ days: 2 }).toString() });
    await discordWith(db);
    const { context, fetch } = client(204);

    const done = await runDiscordJobs(db, context);

    expect(done).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  test("keeps the day open when a post fails, so the next run retries", async ({
    db,
    insertGig,
    insertUser,
  }) => {
    await insertUser();
    await insertGig({ status: "pending", answerBy: toDay(today).add({ days: 1 }).toString() });
    await discordWith(db);

    expect(await runDiscordJobs(db, client(500).context)).toBe(false);
  });

  test("finishes the day without a webhook", async ({ db, insertGig }) => {
    await insertGig({ status: "confirmed", date: toDay(today).add({ days: 7 }).toString() });
    await discordWith(db, "");
    const { context, fetch } = client(204);

    expect(await runDiscordJobs(db, context)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });
});
