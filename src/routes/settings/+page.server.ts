import { fail } from "@sveltejs/kit";

import { listBandDocuments } from "#lib/attachment/server/bandDocument.service.js";
import { bandDocumentActions } from "#lib/attachment/server/bandDocumentActions.js";
import { sendTestReminder } from "#lib/discord/server/reminder.service.js";
import { reminderContext } from "#lib/discord/server/reminderContext.js";
import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message } from "#lib/server/forms.js";
import { brandingActions } from "#lib/settings/server/brandingActions.js";
import {
  getDiscordWebhookUrl,
  getSettings,
  setDiscordLocale,
  updateDiscordSettings,
  updateFinanceSettings,
  updateRequestSettings,
  updateFuelPrices,
  updateHome,
} from "#lib/settings/server/settings.service.js";
import {
  discordInputSchema,
  discordWebhookInputSchema,
  financeSettingsInputSchema,
  fuelPricesInputSchema,
  homeInputSchema,
  requestSettingsInputSchema,
  requestWindowInputSchema,
} from "#lib/settings/settings.schema.js";
import { rerouteAround } from "#lib/travel/server/autoRoute.js";
import { can } from "#lib/user/permissions.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
  const db = getDb();
  const webhookUrl = await getDiscordWebhookUrl(db);
  return {
    settings: await getSettings(db),
    bandDocuments: await listBandDocuments(db),
    discordWebhookUrl: can(locals.user?.roles, "manageUsers") ? webhookUrl : null,
  };
};

export const actions: Actions = {
  ...bandDocumentActions,
  ...brandingActions,
  home: async ({ request }) => {
    const result = parseForm(homeInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "home"));
    }
    if ((await updateHome(getDb(), result.data)) === "moved") {
      await rerouteAround(null);
    }
    return { section: "home", success: true as const };
  },
  fuel: async ({ request }) => {
    const result = parseForm(fuelPricesInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "fuel"));
    }
    await updateFuelPrices(getDb(), result.data);
    return { section: "fuel", success: true as const };
  },
  finance: async ({ request }) => {
    const result = parseForm(financeSettingsInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "finance"));
    }
    await updateFinanceSettings(getDb(), result.data);
    return { section: "finance", success: true as const };
  },
  requests: async ({ request }) => {
    const result = parseForm(requestWindowInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "requests"));
    }
    await updateRequestSettings(getDb(), result.data);
    return { section: "requests", success: true as const };
  },
  requestsDiscord: async ({ request }) => {
    const result = parseForm(requestSettingsInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "requests"));
    }
    await updateRequestSettings(getDb(), result.data);
    return { section: "requests", success: true as const };
  },
  discord: async ({ request }) => {
    const result = parseForm(discordInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "discord"));
    }
    await setDiscordLocale(getDb(), result.data.discordLocale);
    return { section: "discord", success: true as const };
  },
  discordWebhook: async ({ request }) => {
    const result = parseForm(discordWebhookInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "discordWebhook"));
    }
    await updateDiscordSettings(getDb(), result.data);
    return { section: "discordWebhook", success: true as const };
  },
  discordTest: async () => {
    const result = await sendTestReminder(getDb(), reminderContext(new Date()));
    if (!result.ok) {
      return fail(400, failure(message(result.message), "discordTest"));
    }
    return { section: "discordTest", success: true as const };
  },
};
