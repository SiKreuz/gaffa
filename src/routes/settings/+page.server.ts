import { fail } from "@sveltejs/kit";

import { listBandDocuments } from "#lib/attachment/server/bandDocument.service.js";
import { bandDocumentActions } from "#lib/attachment/server/bandDocumentActions.js";
import { sendTestReminder } from "#lib/discord/server/reminder.service.js";
import { reminderContext } from "#lib/discord/server/schedule.js";
import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId } from "#lib/server/forms.js";
import {
  getDiscordWebhookUrl,
  getSettings,
  setDiscordLocale,
  updateBranding,
  updateDiscordSettings,
  updateRequestSettings,
  updateSettings,
} from "#lib/settings/server/settings.service.js";
import {
  brandingInputSchema,
  discordInputSchema,
  discordWebhookInputSchema,
  requestSettingsInputSchema,
  requestWindowInputSchema,
  settingsInputSchema,
} from "#lib/settings/settings.schema.js";
import {
  archiveSoundEngineer,
  createSoundEngineer,
  listSoundEngineers,
  updateSoundEngineer,
} from "#lib/tech/server/soundEngineer.service.js";
import { soundEngineerInputSchema } from "#lib/tech/soundEngineer.schema.js";
import { carInputSchema } from "#lib/travel/car.schema.js";
import { createCar, deleteCar, listCars, updateCar } from "#lib/travel/server/car.service.js";
import { can } from "#lib/user/permissions.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
  const db = getDb();
  const webhookUrl = await getDiscordWebhookUrl(db);
  return {
    settings: await getSettings(db),
    cars: await listCars(db),
    soundEngineers: await listSoundEngineers(db),
    bandDocuments: await listBandDocuments(db),
    discordWebhookUrl: can(locals.user?.role, "manageUsers") ? webhookUrl : null,
  };
};

export const actions: Actions = {
  ...bandDocumentActions,
  settings: async ({ request }) => {
    const result = parseForm(settingsInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "settings"));
    }
    await updateSettings(getDb(), result.data);
    return { section: "settings", success: true as const };
  },
  branding: async ({ request }) => {
    const result = parseForm(brandingInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "branding"));
    }
    await updateBranding(getDb(), result.data);
    return { section: "branding", success: true as const };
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
  createCar: async ({ request }) => {
    const result = parseForm(carInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "new"));
    }
    await createCar(getDb(), result.data);
    return { section: "new", success: true as const };
  },
  updateCar: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(formData);
    const result = parseForm(carInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    if (!(await updateCar(getDb(), id, result.data))) {
      notFound("car");
    }
    return { section: id, success: true as const };
  },
  deleteCar: async ({ request }) => {
    const id = postedId(await request.formData());
    await deleteCar(getDb(), id);
    return { section: "delete", success: true as const };
  },
  createSoundEngineer: async ({ request }) => {
    const result = parseForm(soundEngineerInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "newEngineer"));
    }
    await createSoundEngineer(getDb(), result.data);
    return { section: "newEngineer", success: true as const };
  },
  updateSoundEngineer: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(formData);
    const result = parseForm(soundEngineerInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    const updated = await updateSoundEngineer(getDb(), id, result.data);
    if (!updated) {
      notFound("soundEngineer");
    }
    return { section: id, success: true as const };
  },
  archiveSoundEngineer: async ({ request }) => {
    const id = postedId(await request.formData());
    await archiveSoundEngineer(getDb(), id);
    return { section: "archive", success: true as const };
  },
};
