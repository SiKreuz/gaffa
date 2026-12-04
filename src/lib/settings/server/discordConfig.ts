import { z } from "zod";

import { localeSchema } from "#lib/i18n/locale.js";

export const discordConfigSchema = z.object({
  webhookUrl: z.string(),
  locale: localeSchema,
  reminderDays: z.number().int(),
  postTime: z.instanceof(Temporal.PlainTime),
  requestPing: z.boolean(),
  answerReminder: z.boolean(),
  answerReminderDays: z.number().int(),
  notices: z.object({ confirmed: z.boolean(), declined: z.boolean(), cancelled: z.boolean() }),
  color: z.number().int(),
});

export type DiscordConfig = z.output<typeof discordConfigSchema>;
