import { error, fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";

import { rsvpInputSchema } from "../rsvp.schema";
import { answerGig } from "./rsvp.service";

export async function rsvpAction({ params, request, locals }: RequestEvent<{ id: string }>) {
  if (!locals.user) error(401, "Nicht angemeldet");
  const result = parseForm(rsvpInputSchema, await request.formData());
  if (!result.success) return fail(400, failure("Ungültige Antwort", "rsvp"));
  const answer = { gigId: params.id, userId: locals.user.id, ...result.data };
  if (!(await answerGig(getDb(), answer))) error(404, "Gig nicht gefunden");
  return { section: "rsvp", success: true as const };
}
