import { z } from "zod";

import { latitude, longitude, picked, pickedIssue } from "#lib/address/address.schema.js";
import { answerReminderDaysRange, reminderDaysRange } from "#lib/discord/reminder.js";
import { webhookUrlPattern } from "#lib/discord/webhookUrl.js";
import {
  checkbox,
  decimal,
  integer,
  money,
  oneOf,
  required,
  requiredDecimal,
  text,
  time,
  validationMessage,
} from "#lib/forms.js";
import { answerDaysRange } from "#lib/gig/gig.js";
import { locales } from "#lib/i18n/locale.js";

import { brandColorPattern } from "./brandColor";
import { logoProblem } from "./logo";
import type { BrandImage } from "./logo";

const answerDaysOutOfRange = validationMessage("answerDaysRange");

export const homeInputSchema = z
  .object({
    homeAddress: text(500),
    homeLat: latitude,
    homeLon: longitude,
  })
  .refine((home) => picked({ line: home.homeAddress, lat: home.homeLat, lon: home.homeLon }), {
    ...pickedIssue,
    path: ["homeAddress"],
  });

export type HomeInput = z.output<typeof homeInputSchema>;

export const fuelPricesInputSchema = z.object({
  petrolPrice: requiredDecimal(1.8),
  dieselPrice: requiredDecimal(1.7),
});

export type FuelPricesInput = z.output<typeof fuelPricesInputSchema>;

export const brandingInputSchema = z.object({
  bandName: required("nameRequired", 60),
  brandColor: z.string().trim().regex(brandColorPattern, validationMessage("invalidColor")),
});

export type BrandingInput = z.output<typeof brandingInputSchema>;

function brandImageFile(kind: BrandImage) {
  return z
    .instanceof(File, { error: validationMessage("fileRequired") })
    .superRefine((file, context) => {
      const problem = logoProblem(file, kind);
      if (problem !== undefined) {
        context.addIssue({ code: "custom", message: problem });
      }
    });
}

export const logoInputSchema = z.object({ logo: brandImageFile("logo") });

export const iconInputSchema = z.object({ icon: brandImageFile("icon") });

export const requestWindowInputSchema = z.object({
  answerDays: integer.pipe(
    z
      .number()
      .min(answerDaysRange.min, answerDaysOutOfRange)
      .max(answerDaysRange.max, answerDaysOutOfRange)
      .nullable(),
  ),
});

export type RequestWindowInput = z.output<typeof requestWindowInputSchema>;

const reminderDaysOutOfRange = validationMessage("reminderDaysRange");
const answerReminderDaysOutOfRange = validationMessage("answerReminderDaysRange");

export const discordInputSchema = z.object({ discordLocale: oneOf(locales) });

export const discordWebhookInputSchema = discordInputSchema.extend({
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
  discordPostTime: time.refine((value) => value !== "", validationMessage("timeRequired")),
  discordNoticeConfirmed: checkbox,
  discordNoticeDeclined: checkbox,
  discordNoticeCancelled: checkbox,
});

export type DiscordWebhookInput = z.output<typeof discordWebhookInputSchema>;

export const requestSettingsInputSchema = requestWindowInputSchema
  .extend({
    discordRequestPing: checkbox,
    discordAnswerReminder: checkbox,
    discordAnswerReminderDays: integer.pipe(
      z
        .number()
        .min(answerReminderDaysRange.min, answerReminderDaysOutOfRange)
        .max(answerReminderDaysRange.max, answerReminderDaysOutOfRange)
        .nullable(),
    ),
  })
  .refine((input) => !input.discordAnswerReminder || input.discordAnswerReminderDays !== null, {
    error: answerReminderDaysOutOfRange,
    path: ["discordAnswerReminderDays"],
    when: ({ issues }) => issues.length === 0,
  });

export type RequestSettingsInput = z.output<typeof requestSettingsInputSchema>;

export const financeSettingsInputSchema = z.object({
  bandCutPercent: decimal
    .pipe(z.number().max(100, validationMessage("atMostHundredPercent")).nullable())
    .transform((value) => value ?? 0),
  engineerMinimum: money.transform((value) => value ?? 0),
  engineerBeforeCut: checkbox,
});

export type FinanceSettingsInput = z.output<typeof financeSettingsInputSchema>;
