import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { refreshEstimate } from "#lib/gig/server/frozenEstimate.service.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, routeId } from "#lib/server/forms.js";

import { entryActions } from "./entryActions";

type IdEvent = RequestEvent<{ id: string }>;

const gigOf = (event: IdEvent) => routeId(gigIdSchema, event.params.id, "gig");

async function refreshEstimateAction(event: IdEvent) {
  const outcome = await refreshEstimate(getDb(), gigOf(event));
  if (outcome === "notFound") {
    notFound("gig");
  }
  const section = "settlement";
  return outcome === "refreshed"
    ? { section, success: true as const }
    : fail(400, failure(message("invalidRequest"), section));
}

export const settlementActions = {
  ...entryActions((event: IdEvent) => ({ gigId: gigOf(event) })),
  refreshEstimate: refreshEstimateAction,
};

export const tourEntryActions = entryActions((event: IdEvent) => ({
  tourId: routeId(tourIdSchema, event.params.id, "tour"),
}));

export const postedEntryActions = entryActions<RequestEvent>();
