import { error, fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound } from "#lib/server/forms.js";

import { rsvpInputSchema } from "../rsvp.schema";
import { answerGig } from "./rsvp.service";

export async function rsvpAction({ params, request, locals }: RequestEvent<{ id: string }>) {
  if (!locals.user) {
    error(401, message("notSignedIn"));
  }
  const result = parseForm(rsvpInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, failure(message("invalidAnswer"), "rsvp"));
  }
  const answer = { gigId: params.id, userId: locals.user.id, ...result.data };
  if (!(await answerGig(getDb(), answer))) {
    notFound("gig");
  }
  return { section: "rsvp", success: true as const };
}
