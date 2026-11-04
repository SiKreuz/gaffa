import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import { setSessionCookie, takeLoginCookie } from "#lib/server/authCookies.js";
import { config } from "#lib/server/config.js";
import { getDb, getOidc, redirectUri } from "#lib/server/context.js";
import { createSession } from "#lib/user/server/session.service.js";
import { upsertUserFromClaims } from "#lib/user/server/user.service.js";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ cookies, url }) => {
  const login = takeLoginCookie(cookies);
  if (!login) {
    redirect(303, `${resolve("/login")}?fehler`);
  }

  let claims;
  try {
    claims = await getOidc().finish(new URL(redirectUri + url.search), login);
  } catch (error) {
    console.warn("Login failed", error);
    redirect(303, `${resolve("/login")}?fehler`);
  }

  const db = getDb();
  const user = await upsertUserFromClaims(db, claims, config.adminEmail);
  if (user.active === 0) {
    redirect(303, `${resolve("/login")}?fehler`);
  }
  const { token, expiresAt } = await createSession(db, user.id);
  setSessionCookie(cookies, token, expiresAt);
  redirect(303, login.redirectTo);
};
