import { z } from "zod";

import { localeSchema } from "#lib/i18n/locale.js";

export const settingsSchema = z.object({
  homeAddress: z.string(),
  petrolPrice: z.number(),
  dieselPrice: z.number(),
  discordLocale: localeSchema,
  discordReminderDays: z.number().int(),
  discordRequestPing: z.boolean(),
  discordAnswerReminder: z.boolean(),
  discordAnswerReminderDays: z.number().int(),
  discordPingEveryone: z.boolean(),
});

export type Settings = z.output<typeof settingsSchema>;
