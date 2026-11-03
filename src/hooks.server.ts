import { resolve as resolveRoute } from "$app/paths";
import { redirect } from "@sveltejs/kit";
import type { Handle, ServerInit } from "@sveltejs/kit/hooks";

import { startReminderSchedule } from "#lib/discord/server/schedule.js";
import { localeCookie, resolveLocale } from "#lib/i18n/locale.js";
import { deleteSessionCookie, getSessionToken, setSessionCookie } from "#lib/server/authCookies.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message } from "#lib/server/forms.js";
import { applySecurityHeaders } from "#lib/server/securityHeaders.js";
import { can, isPublicPath, requiredAction } from "#lib/user/permissions.js";
import { validateSession } from "#lib/user/server/session.service.js";

export const init: ServerInit = () => {
  getDb();
  startReminderSchedule();
};

export const handle: Handle = async ({ event, resolve }) => {
  const token = getSessionToken(event.cookies);
  const auth = token === undefined ? null : await validateSession(getDb(), token);
  if (token !== undefined) {
    if (auth) setSessionCookie(event.cookies, token, auth.session.expiresAt);
    else deleteSessionCookie(event.cookies);
  }
  event.locals.user = auth?.user ?? null;
  event.locals.session = auth?.session ?? null;
  const locale = resolveLocale({
    cookie: event.cookies.get(localeCookie),
    saved: auth?.user.locale ?? null,
    acceptLanguage: event.request.headers.get("accept-language"),
  });
  event.locals.locale = locale;

  if (!auth && !isPublicPath(event.url.pathname)) {
    const target =
      event.request.method === "GET" ? event.url.pathname + event.url.search : event.url.pathname;
    redirect(303, `${resolveRoute("/login")}?redirectTo=${encodeURIComponent(target)}`);
  }
  const action = requiredAction(event.request.method, event.url.pathname, event.url.search);
  if (action && !can(auth?.user.role, action)) {
    const forbidden = new Response(message("forbidden", locale), { status: 403 });
    applySecurityHeaders(forbidden.headers, config);
    return forbidden;
  }
  const response = await resolve(event, {
    transformPageChunk: ({ html }) => html.replace("%lang%", locale),
  });
  applySecurityHeaders(response.headers, config);
  return response;
};
