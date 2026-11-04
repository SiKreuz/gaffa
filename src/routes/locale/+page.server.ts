import { error, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { localeCookie } from "#lib/i18n/locale.js";
import { localeInputSchema } from "#lib/i18n/locale.schema.js";
import { getDb } from "#lib/server/context.js";
import { message } from "#lib/server/forms.js";
import { safeRedirect } from "#lib/user/redirect.js";
import { setUserLocale } from "#lib/user/server/user.service.js";

import type { Actions } from "./$types";

const oneYear = 60 * 60 * 24 * 365;

export const actions: Actions = {
  default: async ({ cookies, locals, request }) => {
    const result = parseForm(localeInputSchema, await request.formData());
    if (!result.success) {
      error(400, message("invalidRequest"));
    }
    const { locale, redirectTo } = result.data;
    cookies.set(localeCookie, locale, { path: "/", sameSite: "lax", maxAge: oneYear });
    if (locals.user) {
      await setUserLocale(getDb(), locals.user.id, locale);
    }
    redirect(303, safeRedirect(redirectTo));
  },
};
