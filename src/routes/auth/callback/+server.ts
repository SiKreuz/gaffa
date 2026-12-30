import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import { setSessionCookie, takeLoginCookie } from "#lib/server/authCookies.js";
import { now } from "#lib/server/clock.js";
import { config } from "#lib/server/config.js";
import { getDb, getOidc, redirectUri } from "#lib/server/context.js";
import { OidcUnavailableError } from "#lib/server/oidc.js";
import { failedLoginSearch } from "#lib/user/redirect.js";
import type { LoginFailure } from "#lib/user/redirect.js";
import { syncAvatar } from "#lib/user/server/avatar.service.js";
import { createSession } from "#lib/user/server/session.service.js";
import { upsertUserFromClaims } from "#lib/user/server/user.service.js";

import type { RequestHandler } from "./$types";

function failed(redirectTo?: string, reason?: LoginFailure): never {
  redirect(303, `${resolve("/login")}${failedLoginSearch(redirectTo, reason)}`);
}

export const GET: RequestHandler = async ({ cookies, locals, url }) => {
  const login = takeLoginCookie(cookies);
  if (!login) {
    failed();
  }

  let claims;
  try {
    claims = await getOidc().finish(new URL(redirectUri + url.search), login);
  } catch (error) {
    console.warn("Login failed", error);
    failed(login.redirectTo, error instanceof OidcUnavailableError ? "unavailable" : "refused");
  }

  const db = getDb();
  const user = await upsertUserFromClaims(db, claims, config.adminSubject);
  if (user.deleted) {
    failed(login.redirectTo);
  }
  try {
    await syncAvatar(
      db,
      { dataDir: config.dataDir, issuer: config.oidcIssuer, fetch },
      user.id,
      claims.picture,
    );
  } catch (error) {
    console.warn("Avatar not updated", error);
  }
  const { token, expiresAt } = await createSession(db, user.id, now(), locals.session?.id);
  setSessionCookie(cookies, token, expiresAt);
  redirect(303, login.redirectTo);
};
