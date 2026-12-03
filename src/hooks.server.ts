import { resolve as resolveRoute } from "$app/paths";
import { redirect } from "@sveltejs/kit";
import type { Cookies } from "@sveltejs/kit";
import type { Handle, HandleServerError, ServerInit } from "@sveltejs/kit/hooks";

import { isSoundEngineerOf } from "#lib/gig/server/crewGig.service.js";
import { localeCookie, resolveLocale, toLocale } from "#lib/i18n/locale.js";
import { authenticateMcp } from "#lib/mcp/server/auth.js";
import { mcpCallAllowed, tooManyCalls } from "#lib/mcp/server/limits.js";
import { deleteSessionCookie, getSessionToken } from "#lib/server/authCookies.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { isCrossSiteForm } from "#lib/server/csrf.js";
import { errorBody } from "#lib/server/errors.js";
import { message, notFound } from "#lib/server/forms.js";
import { startDailySchedule } from "#lib/server/schedule.js";
import { applySecurityHeaders } from "#lib/server/securityHeaders.js";
import { fillShell, refusalPage } from "#lib/server/shell.js";
import { brandStyle } from "#lib/settings/brandColor.js";
import { getBranding } from "#lib/settings/server/settings.service.js";
import {
  can,
  gigIdOf,
  isGigPath,
  isPublicPath,
  requiredAction,
  routedPath,
} from "#lib/user/permissions.js";
import { validateSession } from "#lib/user/server/session.service.js";
import type { AuthUser } from "#lib/user/user.types.js";

export const init: ServerInit = () => {
  getDb();
  startDailySchedule();
};

async function authenticate(cookies: Cookies) {
  const token = getSessionToken(cookies);
  if (token === undefined) {
    return null;
  }
  const auth = await validateSession(getDb(), token);
  if (!auth) {
    deleteSessionCookie(cookies);
  }
  return auth;
}

async function guardCrewGig(user: AuthUser | undefined, path: string) {
  if (user === undefined || !isGigPath(path) || can(user.roles, "band")) {
    return;
  }
  const gigId = gigIdOf(path);
  if (gigId === undefined || !(await isSoundEngineerOf(getDb(), gigId, user.id))) {
    notFound("gig");
  }
}

async function currentBrandStyle(): Promise<string> {
  return brandStyle((await getBranding(getDb())).brandColor);
}

function crossSiteRefusal(): Response {
  const refusal = new Response("Cross-site form submissions are forbidden", { status: 403 });
  applySecurityHeaders(refusal.headers, config);
  return refusal;
}

function secured(response: Response): Response {
  applySecurityHeaders(response.headers, config);
  return response;
}

const serveMcp: Handle = async ({ event, resolve }) => {
  const caller = await authenticateMcp(getDb(), event.request, config.origin);
  if (caller instanceof Response) {
    return secured(caller);
  }
  if (!mcpCallAllowed(caller.grantId)) {
    return secured(tooManyCalls());
  }
  event.locals.user = caller.user;
  event.locals.session = null;
  event.locals.locale = toLocale(caller.user.locale);
  return secured(await resolve(event));
};

async function serveApp({ event, resolve }: Parameters<Handle>[0], path: string) {
  const auth = await authenticate(event.cookies);
  event.locals.user = auth?.user ?? null;
  event.locals.session = auth?.session ?? null;
  const locale = resolveLocale({
    cookie: event.cookies.get(localeCookie),
    saved: auth?.user.locale ?? null,
    acceptLanguage: event.request.headers.get("accept-language"),
  });
  event.locals.locale = locale;

  if (!auth && !isPublicPath(path)) {
    const target =
      event.request.method === "GET" ? event.url.pathname + event.url.search : event.url.pathname;
    redirect(303, `${resolveRoute("/login")}?redirectTo=${encodeURIComponent(target)}`);
  }
  const action = requiredAction(event.request.method, path, event.url.search);
  if (action && !can(auth?.user.roles, action)) {
    const forbidden = refusalPage(message("forbidden", locale), locale, 403);
    applySecurityHeaders(forbidden.headers, config);
    return forbidden;
  }
  await guardCrewGig(auth?.user, path);
  const response = await resolve(event, {
    transformPageChunk: ({ html }) => fillShell(html, locale, currentBrandStyle),
  });
  applySecurityHeaders(response.headers, config);
  return response;
}

export const handle: Handle = (input) => {
  const { request, url, route } = input.event;
  const path = routedPath(url.pathname);
  if (path === undefined) {
    return secured(new Response("Bad Request", { status: 400 }));
  }
  if (isCrossSiteForm(request, path, url.origin)) {
    return crossSiteRefusal();
  }
  return route.id === "/mcp" ? serveMcp(input) : serveApp(input, path);
};

export const handleError: HandleServerError = (caught) => {
  if (caught.kind === "unknown") {
    console.error(caught.error);
  }
  return errorBody(caught, toLocale(caught.event.locals.locale));
};
