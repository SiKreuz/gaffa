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
import { errorBody } from "#lib/server/errors.js";
import { message, notFound } from "#lib/server/forms.js";
import { admission, entry } from "#lib/server/gate.js";
import { startDailySchedule } from "#lib/server/schedule.js";
import { applySecurityHeaders } from "#lib/server/securityHeaders.js";
import { fillShell, refusalPage } from "#lib/server/shell.js";
import { brandStyle } from "#lib/settings/brandColor.js";
import { getBranding } from "#lib/settings/server/settings.service.js";
import { validateSession } from "#lib/user/server/session.service.js";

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

async function currentBrandStyle(): Promise<string> {
  return brandStyle((await getBranding(getDb())).brandColor);
}

function crossSiteRefusal(): Response {
  return secured(new Response("Cross-site form submissions are forbidden", { status: 403 }));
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

function badRequest(): Response {
  return secured(new Response("Bad Request", { status: 400 }));
}

function toLogin({ request, url }: { request: Request; url: URL }): never {
  const target = request.method === "GET" ? url.pathname + url.search : url.pathname;
  redirect(303, `${resolveRoute("/login")}?redirectTo=${encodeURIComponent(target)}`);
}

async function serveApp({ event, resolve }: Parameters<Handle>[0]) {
  const auth = await authenticate(event.cookies);
  event.locals.user = auth?.user ?? null;
  event.locals.session = auth?.session ?? null;
  const locale = resolveLocale({
    cookie: event.cookies.get(localeCookie),
    saved: auth?.user.locale ?? null,
    acceptLanguage: event.request.headers.get("accept-language"),
  });
  event.locals.locale = locale;

  const verdict = await admission(event, auth?.user, (gigId, userId) =>
    isSoundEngineerOf(getDb(), gigId, userId),
  );
  if (verdict === "badRequest") {
    return badRequest();
  }
  if (verdict === "login") {
    toLogin(event);
  }
  if (verdict === "forbidden") {
    return secured(refusalPage(message("forbidden", locale), locale, 403));
  }
  if (verdict === "notFound") {
    notFound("gig");
  }
  return secured(
    await resolve(event, {
      transformPageChunk: ({ html }) => fillShell(html, locale, currentBrandStyle),
    }),
  );
}

export const handle: Handle = (input) => {
  const verdict = entry(input.event);
  if (verdict === "badRequest") {
    return badRequest();
  }
  if (verdict === "crossSite") {
    return crossSiteRefusal();
  }
  return input.event.route.id === "/mcp" ? serveMcp(input) : serveApp(input);
};

export const handleError: HandleServerError = (caught) => {
  if (caught.kind === "unknown") {
    console.error(caught.error);
  }
  return errorBody(caught, toLocale(caught.event.locals.locale));
};
