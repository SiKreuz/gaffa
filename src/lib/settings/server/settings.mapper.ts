import type { Models, Scalars } from "#lib/server/db.js";

import type { DiscordWebhookInput } from "../settings.schema";
import { settingsSchema } from "../settings.types";
import type { Settings } from "../settings.types";
import { discordConfigSchema } from "./discordConfig";
import type { DiscordConfig } from "./discordConfig";

type SettingsRow = Scalars<Models.Settings>;

export function toSettings(row: SettingsRow): Settings {
  return settingsSchema.parse({
    homeAddress: row.homeAddress,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    answerDays: row.answerDays,
    discordLocale: row.discordLocale,
    discordReminderDays: row.discordReminderDays,
    discordRequestPing: row.discordRequestPing === 1,
    discordAnswerReminder: row.discordAnswerReminder === 1,
    discordAnswerReminderDays: row.discordAnswerReminderDays,
    discordPingEveryone: row.discordPingEveryone === 1,
    discordNoticeConfirmed: row.discordNoticeConfirmed === 1,
    discordNoticeDeclined: row.discordNoticeDeclined === 1,
    discordNoticeCancelled: row.discordNoticeCancelled === 1,
  });
}

export function toDiscordConfig(row: SettingsRow): DiscordConfig {
  return discordConfigSchema.parse({
    webhookUrl: row.discordWebhookUrl,
    locale: row.discordLocale,
    reminderDays: row.discordReminderDays,
    requestPing: row.discordRequestPing === 1,
    answerReminder: row.discordAnswerReminder === 1,
    answerReminderDays: row.discordAnswerReminderDays,
    pingEveryone: row.discordPingEveryone === 1,
    notices: {
      confirmed: row.discordNoticeConfirmed === 1,
      declined: row.discordNoticeDeclined === 1,
      cancelled: row.discordNoticeCancelled === 1,
    },
  });
}

const flag = (value: boolean) => (value ? 1 : 0);

export function toDiscordSettingsRow({ discordAnswerReminderDays, ...input }: DiscordWebhookInput) {
  return {
    ...input,
    ...(discordAnswerReminderDays === null ? {} : { discordAnswerReminderDays }),
    discordRequestPing: flag(input.discordRequestPing),
    discordAnswerReminder: flag(input.discordAnswerReminder),
    discordPingEveryone: flag(input.discordPingEveryone),
    discordNoticeConfirmed: flag(input.discordNoticeConfirmed),
    discordNoticeDeclined: flag(input.discordNoticeDeclined),
    discordNoticeCancelled: flag(input.discordNoticeCancelled),
  };
}
