import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import { deleteSessionCookie, setLoginCookie } from "#lib/server/authCookies.js";
import { config } from "#lib/server/config.js";
import { getDb, getOidc } from "#lib/server/context.js";
import { OidcUnavailableError } from "#lib/server/oidc.js";
import { failedLoginSearch, loginFailure, safeRedirect } from "#lib/user/redirect.js";
import { invalidateSession } from "#lib/user/server/session.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ locals, url }) => {
  if (locals.user) {
    redirect(303, safeRedirect(url.searchParams.get("redirectTo")));
  }
  return { failure: loginFailure(url.searchParams) };
};

async function startLogin(redirectTo: string) {
  try {
    return await getOidc().start();
  } catch (error) {
    if (!(error instanceof OidcUnavailableError)) {
      throw error;
    }
    console.warn("Login failed", error);
    redirect(303, `${resolve("/login")}${failedLoginSearch(redirectTo, "unavailable")}`);
  }
}

export const actions: Actions = {
  login: async ({ cookies, url }) => {
    const redirectTo = safeRedirect(url.searchParams.get("redirectTo"));
    const { url: authorizationUrl, checks } = await startLogin(redirectTo);
    setLoginCookie(cookies, { ...checks, redirectTo });
    redirect(303, authorizationUrl, { external: [new URL(config.oidcIssuer).origin] });
  },
  logout: async ({ cookies, locals }) => {
    if (locals.session) {
      await invalidateSession(getDb(), locals.session.id);
    }
    deleteSessionCookie(cookies);
    redirect(303, resolve("/login"));
  },
};
