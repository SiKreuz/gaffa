import { z } from "zod";

import { localeSchema } from "#lib/i18n/locale.js";

export const discordConfigSchema = z.object({
  webhookUrl: z.string(),
  locale: localeSchema,
  reminderDays: z.number().int(),
  requestPing: z.boolean(),
  answerReminder: z.boolean(),
  answerReminderDays: z.number().int(),
  pingEveryone: z.boolean(),
  notices: z.object({ confirmed: z.boolean(), declined: z.boolean(), cancelled: z.boolean() }),
});

export type DiscordConfig = z.output<typeof discordConfigSchema>;
