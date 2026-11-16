import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message } from "#lib/server/forms.js";

import type { BrandImage } from "../logo";
import { brandingInputSchema, iconInputSchema, logoInputSchema } from "../settings.schema";
import { removeBrandImage, setBrandImage } from "./logo.service";
import { updateBranding } from "./settings.service";

async function store(kind: BrandImage, file: File) {
  const stored = await setBrandImage(getDb(), config.dataDir, kind, file);
  if (!stored.ok) {
    return fail(400, failure(message(stored.message), kind));
  }
  return { section: kind, success: true as const };
}

async function remove(kind: BrandImage) {
  await removeBrandImage(getDb(), config.dataDir, kind);
  return { section: kind, success: true as const };
}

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
    return result.success ? store("logo", result.data.logo) : fail(400, invalid(result, "logo"));
  },
  removeLogo: () => remove("logo"),
  icon: async ({ request }: RequestEvent) => {
    const result = parseForm(iconInputSchema, await request.formData());
    return result.success ? store("icon", result.data.icon) : fail(400, invalid(result, "icon"));
  },
  removeIcon: () => remove("icon"),
};
