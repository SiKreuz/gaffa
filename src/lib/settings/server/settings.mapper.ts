import type { Models, Scalars } from "#lib/server/db.js";

import { discordColor } from "../brandColor";
import type {
  DiscordWebhookInput,
  RequestSettingsInput,
  RequestWindowInput,
} from "../settings.schema";
import { brandingSchema, settingsSchema } from "../settings.types";
import type { Branding, Settings } from "../settings.types";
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
    discordPostTime: row.discordPostTime,
    discordRequestPing: row.discordRequestPing === 1,
    discordAnswerReminder: row.discordAnswerReminder === 1,
    discordAnswerReminderDays: row.discordAnswerReminderDays,
    discordNoticeConfirmed: row.discordNoticeConfirmed === 1,
    discordNoticeDeclined: row.discordNoticeDeclined === 1,
    discordNoticeCancelled: row.discordNoticeCancelled === 1,
  });
}

export function toBranding(row: SettingsRow): Branding {
  return brandingSchema.parse({
    bandName: row.bandName,
    brandColor: row.brandColor,
    logoVersion: row.logoFile === null ? null : row.logoVersion,
    iconVersion: row.iconFile === null ? null : row.iconVersion,
  });
}

export function toDiscordConfig(row: SettingsRow): DiscordConfig {
  return discordConfigSchema.parse({
    webhookUrl: row.discordWebhookUrl,
    locale: row.discordLocale,
    reminderDays: row.discordReminderDays,
    postTime: row.discordPostTime,
    requestPing: row.discordRequestPing === 1,
    answerReminder: row.discordAnswerReminder === 1,
    answerReminderDays: row.discordAnswerReminderDays,
    notices: {
      confirmed: row.discordNoticeConfirmed === 1,
      declined: row.discordNoticeDeclined === 1,
      cancelled: row.discordNoticeCancelled === 1,
    },
    color: discordColor(row.brandColor),
  });
}

const flag = (value: boolean) => (value ? 1 : 0);

export function toDiscordSettingsRow(input: DiscordWebhookInput) {
  return {
    discordLocale: input.discordLocale,
    discordWebhookUrl: input.discordWebhookUrl,
    discordReminderDays: input.discordReminderDays,
    discordPostTime: input.discordPostTime,
    discordNoticeConfirmed: flag(input.discordNoticeConfirmed),
    discordNoticeDeclined: flag(input.discordNoticeDeclined),
    discordNoticeCancelled: flag(input.discordNoticeCancelled),
  };
}

export function toRequestSettingsRow(input: RequestWindowInput | RequestSettingsInput) {
  if (!("discordRequestPing" in input)) {
    return { answerDays: input.answerDays };
  }
  const { discordAnswerReminderDays, ...rest } = input;
  return {
    ...rest,
    ...(discordAnswerReminderDays === null ? {} : { discordAnswerReminderDays }),
    discordRequestPing: flag(input.discordRequestPing),
    discordAnswerReminder: flag(input.discordAnswerReminder),
  };
}
