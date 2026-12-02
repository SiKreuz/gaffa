import { z } from "zod";

import { localeSchema } from "#lib/i18n/locale.js";

import { brandColorPattern } from "./brandColor";

export const settingsSchema = z.object({
  homeAddress: z.string(),
  homeLat: z.number().nullable(),
  homeLon: z.number().nullable(),
  petrolPrice: z.number(),
  dieselPrice: z.number(),
  answerDays: z.number().int().nullable(),
  discordLocale: localeSchema,
  discordReminderDays: z.number().int(),
  discordPostTime: z.string(),
  discordRequestPing: z.boolean(),
  discordAnswerReminder: z.boolean(),
  discordAnswerReminderDays: z.number().int(),
  discordNoticeConfirmed: z.boolean(),
  discordNoticeDeclined: z.boolean(),
  discordNoticeCancelled: z.boolean(),
  bandCutPercent: z.number(),
  engineerMinimum: z.number(),
  engineerBeforeCut: z.boolean(),
});

export type Settings = z.output<typeof settingsSchema>;

export const brandingSchema = z.object({
  bandName: z.string(),
  brandColor: z.string().regex(brandColorPattern),
  logoVersion: z.number().int().nullable(),
  iconVersion: z.number().int().nullable(),
});

export type Branding = z.output<typeof brandingSchema>;
