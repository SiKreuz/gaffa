import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { withRequestRefresh, withStatusNotice } from "#lib/discord/server/requestActions.js";
import { failure, parseForm } from "#lib/forms.js";
import type { StatusChangeResult } from "#lib/gig/server/gigStatus.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, routeId, signedInUser } from "#lib/server/forms.js";

import { closeRequestInputSchema, followUpInputSchema } from "../booking.schema";
import { closeRequest, followedUp, markVenueTold, setFollowUp } from "./request.service";

export type RequestCall = {
  params: { id: GigId };
  locals: App.Locals;
  formData: FormData;
};

export function onGigPage<Result>(action: (call: RequestCall) => Promise<Result>) {
  return async (event: RequestEvent<{ id: string }>) =>
    action({
      params: { id: routeId(gigIdSchema, event.params.id, "gig") },
      locals: event.locals,
      formData: await event.request.formData(),
    });
}

export function onBookingPage<Result>(action: (call: RequestCall) => Promise<Result>) {
  return async (event: RequestEvent) => {
    const formData = await event.request.formData();
    return action({
      params: { id: postedId(gigIdSchema, formData) },
      locals: event.locals,
      formData,
    });
  };
}

export function requestOutcome(result: StatusChangeResult) {
  if (result === "notFound") {
    notFound("gig");
  }
  if (result === "notAllowed") {
    return fail(400, failure(message("requestNotOpen"), "request"));
  }
  return { section: "request", success: true as const };
}

export async function followedUpAction({ params }: RequestCall) {
  return requestOutcome(await followedUp(getDb(), params.id, currentDay()));
}

export async function followUpOnAction({ params, formData }: RequestCall) {
  const result = parseForm(followUpInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, "request"));
  }
  const { followUpOn } = result.data;
  const outcome = await setFollowUp(getDb(), { id: params.id, followUpOn, today: currentDay() });
  if (outcome === "pastDate" || outcome === "afterGig") {
    const errors = { followUpOn: outcome };
    return fail(400, invalid({ errors, values: { followUpOn } }, "request"));
  }
  return requestOutcome(outcome);
}

async function closeRequestCall({ params, locals, formData }: RequestCall) {
  const user = signedInUser(locals);
  const result = parseForm(closeRequestInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, "request"));
  }
  const closure = { id: params.id, ...result.data, userId: user.id };
  return requestOutcome(await closeRequest(getDb(), closure));
}

export const closeRequestAction = withRequestRefresh(
  withStatusNotice("declined", closeRequestCall),
);

export async function venueToldAction({ params }: RequestCall) {
  if (!(await markVenueTold(getDb(), params.id))) {
    notFound("gig");
  }
  return { section: "request", success: true as const };
}
