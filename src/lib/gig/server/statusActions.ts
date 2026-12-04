import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import type { GigStatus } from "#lib/enums.js";
import { failure, parseForm } from "#lib/forms.js";
import { gigIdSchema } from "#lib/ids.js";
import { currentDay } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, routeId, signedInUser } from "#lib/server/forms.js";

import { statusChangeInputSchema } from "../gig.schema";
import { changeStatus, reopenGig } from "./gigStatus.service";
import type { StatusChangeResult } from "./gigStatus.service";

type GigEvent = RequestEvent<{ id: string }>;

export function statusOutcome(result: StatusChangeResult) {
  if (result === "notFound") {
    notFound("gig");
  }
  if (result === "notAllowed") {
    return fail(400, failure(message("statusNotAllowed"), "status"));
  }
  return { section: "status", success: true as const };
}

export function statusAction(to: GigStatus) {
  return async (event: GigEvent) => {
    const user = signedInUser(event.locals);
    const result = parseForm(statusChangeInputSchema, await event.request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "status"));
    }
    const { reason } = result.data;
    const id = routeId(gigIdSchema, event.params.id, "gig");
    const change = { id, to, userId: user.id, reason, today: currentDay() };
    return statusOutcome(await changeStatus(getDb(), change));
  };
}

export async function reopenAction(event: GigEvent) {
  return statusOutcome(
    await reopenGig(getDb(), routeId(gigIdSchema, event.params.id, "gig"), currentDay()),
  );
}
