import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import { memberRsvpInputSchema, rsvpInputSchema } from "#lib/rsvp/rsvp.schema.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, postedId, routeId, signedInUser } from "#lib/server/forms.js";

import { answerGig, clearAnswer } from "./rsvp.service";
import type { AnswerResult } from "./rsvp.service";

type GigEvent = RequestEvent<{ id: string }>;

const answered = { section: "rsvp", success: true as const };

function answerOutcome(result: AnswerResult, subject: "gig" | "gigOrMember") {
  if (result === "notFound") {
    notFound(subject);
  }
  if (result === "closed") {
    return fail(400, failure(message("gigClosed"), "rsvp"));
  }
  return answered;
}

export async function rsvpAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  const result = parseForm(rsvpInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, failure(message("invalidAnswer"), "rsvp"));
  }
  const gigId = routeId(gigIdSchema, event.params.id, "gig");
  const answer = { gigId, userId: user.id, ...result.data };
  return answerOutcome(await answerGig(getDb(), answer), "gig");
}

export async function memberRsvpAction(event: GigEvent) {
  const admin = signedInUser(event.locals);
  const formData = await event.request.formData();
  const member = {
    gigId: routeId(gigIdSchema, event.params.id, "gig"),
    userId: postedId(userIdSchema, formData, "userId"),
  };
  const result = parseForm(memberRsvpInputSchema, formData);
  if (!result.success) {
    return fail(400, failure(message("invalidAnswer"), "rsvp"));
  }
  const { answer } = result.data;
  if (answer === "open") {
    const cleared = await clearAnswer(getDb(), member);
    return cleared === "closed" ? answerOutcome("closed", "gigOrMember") : answered;
  }
  return answerOutcome(
    await answerGig(getDb(), { ...member, answer, answeredById: admin.id }),
    "gigOrMember",
  );
}
