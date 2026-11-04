import { resolve } from "$app/paths";

import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { getCalendarToken, rotateCalendarToken } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, url }) => {
  const token = await getCalendarToken(getDb(), locals.user?.id ?? "");
  if (token === undefined) {
    return { feedUrl: null };
  }
  const here = new URL(url.pathname, config.origin);
  return { feedUrl: new URL(resolve("/calendar/[token].ics", { token }), here).href };
};

export const actions: Actions = {
  token: async ({ locals }) => {
    if (!(await rotateCalendarToken(getDb(), locals.user?.id ?? ""))) {
      notFound("user");
    }
    return { success: true as const };
  },
};
