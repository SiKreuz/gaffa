import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { gigIdSchema } from "#lib/ids.js";
import { rsvpInputSchema } from "#lib/rsvp/rsvp.schema.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, routeId, signedInUser } from "#lib/server/forms.js";

import { answerAsCrew } from "./crewOffer.service";

const section = "rsvp";

export async function crewAnswerAction(event: RequestEvent<{ id: string }>) {
  const user = signedInUser(event.locals);
  const gigId = routeId(gigIdSchema, event.params.id, "gig");
  const result = parseForm(rsvpInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, failure(message("invalidAnswer"), section));
  }
  const answered = await answerAsCrew(getDb(), { gigId, userId: user.id, ...result.data });
  if (answered === "notFound") {
    notFound("gig");
  }
  if (answered === "closed") {
    return fail(400, failure(message("crewAnswerClosed"), section));
  }
  return { section, success: true as const };
}
