import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { todayIso } from "#lib/format.js";
import { failure, parseForm } from "#lib/forms.js";
import type { StatusChangeResult } from "#lib/gig/server/gigStatus.service.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, signedInUser } from "#lib/server/forms.js";

import { closeRequestInputSchema } from "../booking.schema";
import { closeRequest, followedUp, markVenueTold } from "./request.service";

type GigEvent = RequestEvent<{ id: string }>;

function requestOutcome(result: StatusChangeResult) {
  if (result === "notFound") {
    notFound("gig");
  }
  if (result === "notAllowed") {
    return fail(400, failure(message("requestNotOpen"), "request"));
  }
  return { section: "request", success: true as const };
}

export async function followedUpAction(event: GigEvent) {
  return requestOutcome(await followedUp(getDb(), event.params.id, todayIso()));
}

export async function closeRequestAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  const result = parseForm(closeRequestInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, invalid(result, "request"));
  }
  const closure = { id: event.params.id, ...result.data, userId: user.id };
  return requestOutcome(await closeRequest(getDb(), closure));
}

export async function venueToldAction(event: GigEvent) {
  if (!(await markVenueTold(getDb(), event.params.id))) {
    notFound("gig");
  }
  return { section: "request", success: true as const };
}
