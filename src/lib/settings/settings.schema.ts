import { z } from "zod";

import { answerReminderDaysRange, reminderDaysRange } from "#lib/discord/reminder.js";
import { webhookUrlPattern } from "#lib/discord/webhookUrl.js";
import { checkbox, integer, oneOf, requiredNumber, text, validationMessage } from "#lib/forms.js";
import { answerDaysRange } from "#lib/gig/gig.js";
import { locales } from "#lib/i18n/locale.js";

const answerDaysOutOfRange = validationMessage("answerDaysRange");

export const settingsInputSchema = z.object({
  homeAddress: text(500),
  petrolPrice: requiredNumber(1.8),
  dieselPrice: requiredNumber(1.7),
  answerDays: integer.pipe(
    z
      .number()
      .min(answerDaysRange.min, answerDaysOutOfRange)
      .max(answerDaysRange.max, answerDaysOutOfRange)
      .nullable(),
  ),
});

export type SettingsInput = z.output<typeof settingsInputSchema>;

const reminderDaysOutOfRange = validationMessage("reminderDaysRange");
const answerReminderDaysOutOfRange = validationMessage("answerReminderDaysRange");

export const discordInputSchema = z.object({ discordLocale: oneOf(locales) });

export const discordWebhookInputSchema = discordInputSchema
  .extend({
    discordWebhookUrl: text(300).refine(
      (url) => url === "" || webhookUrlPattern.test(url),
      validationMessage("invalidWebhook"),
    ),
    discordReminderDays: integer.pipe(
      z
        .number({ error: reminderDaysOutOfRange })
        .min(reminderDaysRange.min, reminderDaysOutOfRange)
        .max(reminderDaysRange.max, reminderDaysOutOfRange),
    ),
    discordRequestPing: checkbox,
    discordAnswerReminder: checkbox,
    discordAnswerReminderDays: integer.pipe(
      z
        .number()
        .min(answerReminderDaysRange.min, answerReminderDaysOutOfRange)
        .max(answerReminderDaysRange.max, answerReminderDaysOutOfRange)
        .nullable(),
    ),
    discordPingEveryone: checkbox,
    discordNoticeConfirmed: checkbox,
    discordNoticeDeclined: checkbox,
    discordNoticeCancelled: checkbox,
  })
  .refine((input) => !input.discordAnswerReminder || input.discordAnswerReminderDays !== null, {
    message: answerReminderDaysOutOfRange,
    path: ["discordAnswerReminderDays"],
    when: ({ issues }) => issues.length === 0,
  });

export type DiscordWebhookInput = z.output<typeof discordWebhookInputSchema>;
