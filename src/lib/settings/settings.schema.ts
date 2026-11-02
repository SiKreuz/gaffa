import { z } from "zod";

import { webhookUrlPattern } from "#lib/discord/webhookUrl.js";
import { oneOf, requiredNumber, text, validationMessage } from "#lib/forms.js";
import { locales } from "#lib/i18n/locale.js";

export const settingsInputSchema = z.object({
  homeAddress: text(500),
  petrolPrice: requiredNumber(1.8),
  dieselPrice: requiredNumber(1.7),
});

export type SettingsInput = z.output<typeof settingsInputSchema>;

export const discordInputSchema = z.object({ discordLocale: oneOf(locales) });

export const discordWebhookInputSchema = discordInputSchema.extend({
  discordWebhookUrl: text(300).refine(
    (url) => url === "" || webhookUrlPattern.test(url),
    validationMessage("invalidWebhook"),
  ),
});
