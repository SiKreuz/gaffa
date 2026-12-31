import { fail, redirect } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { checkAuthorize } from "#lib/oauth/server/authorize.js";
import type { AuthorizeRequest } from "#lib/oauth/server/authorize.js";
import { decide, denied, toConsent } from "#lib/oauth/server/consent.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message, signedInUser } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

function check(params: Record<string, string>) {
  return checkAuthorize(getDb(), params, config.origin);
}

async function answer(url: URL, decision: (request: AuthorizeRequest) => string | Promise<string>) {
  const outcome = await check(Object.fromEntries(url.searchParams));
  if (outcome.kind === "badClient") {
    return fail(400, failure(message("invalidRequest")));
  }
  // The CSP's form-action blocks a redirect to the app, so the page takes the browser there.
  return {
    location: outcome.kind === "redirect" ? outcome.location : await decision(outcome.request),
  };
}

export const load: PageServerLoad = async ({ url, locals }) => {
  const user = signedInUser(locals);
  const params = Object.fromEntries(url.searchParams);
  const outcome = await check(params);
  if (outcome.kind === "redirect") {
    redirect(303, outcome.location, { external: true });
  }
  return {
    consent:
      outcome.kind === "consent"
        ? toConsent(outcome.client.name, outcome.request.redirectUri, params)
        : null,
    userName: user.name || user.email,
  };
};

export const actions: Actions = {
  allow: ({ url, locals }) => {
    const user = signedInUser(locals);
    return answer(url, (request) => decide(getDb(), { request, userId: user.id }, config.origin));
  },
  deny: ({ url, locals }) => {
    signedInUser(locals);
    return answer(url, (request) => denied(request, config.origin));
  },
};
