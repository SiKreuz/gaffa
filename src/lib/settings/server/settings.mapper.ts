import { timeText, toTime } from "#lib/server/clock.js";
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
    homeLat: row.homeLat,
    homeLon: row.homeLon,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    answerDays: row.answerDays,
    discordLocale: row.discordLocale,
    discordReminderDays: row.discordReminderDays,
    discordPostTime: timeText(row.discordPostTime),
    discordRequestPing: row.discordRequestPing,
    discordAnswerReminder: row.discordAnswerReminder,
    discordAnswerReminderDays: row.discordAnswerReminderDays,
    discordNoticeConfirmed: row.discordNoticeConfirmed,
    discordNoticeDeclined: row.discordNoticeDeclined,
    discordNoticeCancelled: row.discordNoticeCancelled,
    bandCutPercent: row.bandCutPercent,
    engineerMinimum: row.engineerMinimum,
    engineerBeforeCut: row.engineerBeforeCut,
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
    requestPing: row.discordRequestPing,
    answerReminder: row.discordAnswerReminder,
    answerReminderDays: row.discordAnswerReminderDays,
    notices: {
      confirmed: row.discordNoticeConfirmed,
      declined: row.discordNoticeDeclined,
      cancelled: row.discordNoticeCancelled,
    },
    color: discordColor(row.brandColor),
  });
}

export function toDiscordSettingsRow(input: DiscordWebhookInput) {
  return {
    discordLocale: input.discordLocale,
    discordWebhookUrl: input.discordWebhookUrl,
    discordReminderDays: input.discordReminderDays,
    discordPostTime: toTime(input.discordPostTime),
    discordNoticeConfirmed: input.discordNoticeConfirmed,
    discordNoticeDeclined: input.discordNoticeDeclined,
    discordNoticeCancelled: input.discordNoticeCancelled,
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
  };
}
