import { fail } from "@sveltejs/kit";

import { noticeVenueYes, noticeWithdrawals } from "#lib/discord/server/venueYesNotice.service.js";
import { parseForm } from "#lib/forms.js";
import { statusOutcome } from "#lib/gig/server/statusActions.js";
import { currentDay } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { invalid, signedInUser } from "#lib/server/forms.js";

import { confirmInputSchema, venueYesInputSchema } from "../booking.schema";
import { requestOutcome } from "./requestActions";
import type { RequestCall } from "./requestActions";
import { confirmOffer, venueYes } from "./venueYes.service";

export async function venueYesAction({ params, locals, formData }: RequestCall) {
  const user = signedInUser(locals);
  const result = parseForm(venueYesInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, "request"));
  }
  const change = { id: params.id, ...result.data, userId: user.id, today: currentDay() };
  const { result: outcome, withdrawn, accepted } = await venueYes(getDb(), change);
  if (outcome === "changed") {
    const notices = accepted.map((gigId) => ({ gigId, next: change.next, actorName: user.name }));
    await noticeVenueYes(notices, { withdrawn, actorName: user.name });
  }
  return requestOutcome(outcome);
}

export async function confirmAction({ params, locals, formData }: RequestCall) {
  const user = signedInUser(locals);
  const result = parseForm(confirmInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, "status"));
  }
  const confirmation = { id: params.id, ...result.data, userId: user.id, today: currentDay() };
  const { result: outcome, withdrawn } = await confirmOffer(getDb(), confirmation);
  await noticeWithdrawals({ withdrawn, actorName: user.name });
  return statusOutcome(outcome);
}
