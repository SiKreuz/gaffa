import { faker } from "@faker-js/faker/locale/en";
import { vi } from "vitest";
import { z } from "zod";

import { discordMessageIdSchema } from "#lib/ids.js";
import type { DiscordMessageId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import {
  updateDiscordSettings,
  updateRequestSettings,
} from "#lib/settings/server/settings.service.js";
import type { DiscordWebhookInput, RequestSettingsInput } from "#lib/settings/settings.schema.js";

import type { ReminderContext } from "./reminder.service";
import type { WebhookFetch } from "./webhook";

export const now = Temporal.Instant.from("2027-05-03T16:42:00Z");

const fieldSchema = z.object({ name: z.string(), value: z.string() });

const embedSchema = z.object({
  url: z.string(),
  color: z.number(),
  fields: z.array(fieldSchema),
  footer: z.object({ text: z.string() }),
});

const postedSchema = z.object({
  content: z.string(),
  embeds: z.array(embedSchema),
  allowed_mentions: z.object({ parse: z.array(z.string()) }),
});

export type Posted = z.output<typeof postedSchema>;

type Edit = { url: string; body: Posted };

function respond(status: number, messageId: DiscordMessageId): Response {
  return status < 300
    ? Response.json({ id: messageId }, { status })
    : new Response(null, { status });
}

export function fakeClient(status = 200, editStatus = 200) {
  const messageId = discordMessageIdSchema.parse(faker.string.numeric(19));
  const posted: Posted[] = [];
  const edited: Edit[] = [];
  const fetch = vi.fn<WebhookFetch>((url, init) => {
    const body = postedSchema.parse(JSON.parse(z.string().parse(init.body)));
    if (init.method === "PATCH") {
      edited.push({ url, body });
      return Promise.resolve(respond(editStatus, messageId));
    }
    posted.push(body);
    return Promise.resolve(respond(status, messageId));
  });
  const context: ReminderContext = {
    client: { fetch, wait: () => Promise.resolve() },
    now,
    gigUrl: (id) => `https://gigs.example.org/gigs/${id}`,
  };
  return { context, posted, edited, fetch, messageId };
}

export const buildDiscordSettingsInput = (
  overrides: Partial<DiscordWebhookInput> = {},
): DiscordWebhookInput => ({
  discordLocale: faker.helpers.arrayElement(["de", "en"] as const),
  discordWebhookUrl: `https://discord.com/api/webhooks/${faker.string.numeric(18)}/${faker.string.alphanumeric(40)}`,
  discordReminderDays: faker.number.int({ min: 0, max: 60 }),
  discordPostTime: `${String(faker.number.int({ min: 0, max: 23 })).padStart(2, "0")}:${faker.helpers.arrayElement(["00", "15", "30", "45"])}`,
  discordNoticeConfirmed: faker.datatype.boolean(),
  discordNoticeDeclined: faker.datatype.boolean(),
  discordNoticeCancelled: faker.datatype.boolean(),
  ...overrides,
});

export const buildRequestSettingsInput = (
  overrides: Partial<RequestSettingsInput> = {},
): RequestSettingsInput => ({
  answerDays: null,
  discordRequestPing: faker.datatype.boolean(),
  discordAnswerReminder: faker.datatype.boolean(),
  discordAnswerReminderDays: faker.number.int({ min: 1, max: 14 }),
  ...overrides,
});

export type DiscordSettings = DiscordWebhookInput & RequestSettingsInput;

export async function saveDiscordSettings(
  db: Db,
  overrides: Partial<DiscordSettings> = {},
): Promise<DiscordSettings> {
  const settings = { ...buildDiscordSettingsInput(), ...buildRequestSettingsInput(), ...overrides };
  const {
    answerDays,
    discordRequestPing,
    discordAnswerReminder,
    discordAnswerReminderDays,
    ...webhook
  } = settings;
  await updateDiscordSettings(db, webhook);
  await updateRequestSettings(db, {
    answerDays,
    discordRequestPing,
    discordAnswerReminder,
    discordAnswerReminderDays,
  });
  return settings;
}

export async function discordWith(db: Db, overrides: Partial<DiscordSettings> = {}, status = 200) {
  const url = faker.internet.url();
  await saveDiscordSettings(db, {
    discordLocale: "de",
    discordRequestPing: true,
    discordWebhookUrl: url,
    ...overrides,
  });
  return { ...fakeClient(status), url };
}
