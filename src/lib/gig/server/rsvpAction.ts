import { error, fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, postedId } from "#lib/server/forms.js";

import { memberRsvpInputSchema, rsvpInputSchema } from "../rsvp.schema";
import { answerGig, clearAnswer } from "./rsvp.service";

type GigEvent = RequestEvent<{ id: string }>;

function signedInUser({ locals }: GigEvent) {
  if (!locals.user) {
    error(401, message("notSignedIn"));
  }
  return locals.user;
}

const answered = { section: "rsvp", success: true as const };

export async function rsvpAction(event: GigEvent) {
  const user = signedInUser(event);
  const result = parseForm(rsvpInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, failure(message("invalidAnswer"), "rsvp"));
  }
  const answer = { gigId: event.params.id, userId: user.id, ...result.data };
  if (!(await answerGig(getDb(), answer))) {
    notFound("gig");
  }
  return answered;
}

export async function memberRsvpAction(event: GigEvent) {
  const admin = signedInUser(event);
  const formData = await event.request.formData();
  const member = { gigId: event.params.id, userId: postedId(formData, "userId") };
  const result = parseForm(memberRsvpInputSchema, formData);
  if (!result.success) {
    return fail(400, failure(message("invalidAnswer"), "rsvp"));
  }
  const { answer } = result.data;
  if (answer === "open") {
    await clearAnswer(getDb(), member);
    return answered;
  }
  if (!(await answerGig(getDb(), { ...member, answer, answeredById: admin.id }))) {
    notFound("gigOrMember");
  }
  return answered;
}
