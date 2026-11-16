import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message } from "#lib/server/forms.js";

import { brandingInputSchema, logoInputSchema } from "../settings.schema";
import { removeLogo, setLogo } from "./logo.service";
import { updateBranding } from "./settings.service";

export const brandingActions = {
  branding: async ({ request }: RequestEvent) => {
    const result = parseForm(brandingInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "branding"));
    }
    await updateBranding(getDb(), result.data);
    return { section: "branding", success: true as const };
  },
  logo: async ({ request }: RequestEvent) => {
    const result = parseForm(logoInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "logo"));
    }
    const stored = await setLogo(getDb(), config.dataDir, result.data.logo);
    if (!stored.ok) {
      return fail(400, failure(message(stored.message), "logo"));
    }
    return { section: "logo", success: true as const };
  },
  removeLogo: async () => {
    await removeLogo(getDb(), config.dataDir);
    return { section: "logo", success: true as const };
  },
};
