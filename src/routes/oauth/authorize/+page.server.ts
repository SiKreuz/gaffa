import { fail, redirect } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { checkAuthorize } from "#lib/oauth/server/authorize.js";
import { decide, denied, stringFields, toConsent } from "#lib/oauth/server/consent.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message, signedInUser } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

async function checked(params: Record<string, string>) {
  const outcome = await checkAuthorize(getDb(), params, config.origin);
  if (outcome.kind === "redirect") {
    redirect(303, outcome.location);
  }
  return outcome.kind === "consent" ? outcome : undefined;
}

export const load: PageServerLoad = async ({ url, locals }) => {
  const user = signedInUser(locals);
  const params = stringFields(url.searchParams);
  const outcome = await checked(params);
  return {
    consent: outcome ? toConsent(outcome.client.name, outcome.request.redirectUri, params) : null,
    userName: user.name || user.email,
  };
};

export const actions: Actions = {
  allow: async ({ request, locals }) => {
    const user = signedInUser(locals);
    const outcome = await checked(stringFields(await request.formData()));
    if (!outcome) {
      return fail(400, failure(message("invalidRequest")));
    }
    return {
      location: await decide(getDb(), { request: outcome.request, userId: user.id }, config.origin),
    };
  },
  deny: async ({ request, locals }) => {
    signedInUser(locals);
    const outcome = await checked(stringFields(await request.formData()));
    if (!outcome) {
      return fail(400, failure(message("invalidRequest")));
    }
    return { location: denied(outcome.request, config.origin) };
  },
};
