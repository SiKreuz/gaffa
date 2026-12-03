import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { refreshEstimate } from "#lib/gig/server/frozenEstimate.service.js";
import { gigIdSchema, shareIdSchema, tourIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, routeId, signedInUser } from "#lib/server/forms.js";

import { engineerShareInputSchema, settleInputSchema } from "../finance.schema";
import { setEngineerShare } from "./engineerShare.service";
import { entryActions } from "./entryActions";
import { reopen, settle } from "./settle.service";
import type { ReopenOutcome, SettleOutcome, SettleScope } from "./settle.service";
import { takeBackPayout } from "./sharePayout.service";

type IdEvent = RequestEvent<{ id: string }>;

type Owner = { subject: "gig" | "tour"; scopeOf: (event: IdEvent) => SettleScope };

const section = "settlement";

const done = { section, success: true as const };

const gigOf = (event: IdEvent) => routeId(gigIdSchema, event.params.id, "gig");

const onGig: Owner = { subject: "gig", scopeOf: (event) => ({ gigId: gigOf(event) }) };

const onTour: Owner = {
  subject: "tour",
  scopeOf: (event) => ({ tourId: routeId(tourIdSchema, event.params.id, "tour") }),
};

async function engineerShareAction(event: IdEvent) {
  const result = parseForm(engineerShareInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  const outcome = await setEngineerShare(getDb(), gigOf(event), result.data.engineerShare);
  if (outcome === "notFound") {
    notFound("gig");
  }
  if (outcome === "saved") {
    return done;
  }
  return fail(400, failure(message(outcome === "invalid" ? "invalidRequest" : outcome), section));
}

async function refreshEstimateAction(event: IdEvent) {
  const outcome = await refreshEstimate(getDb(), gigOf(event));
  if (outcome === "notFound") {
    notFound("gig");
  }
  return outcome === "refreshed" ? done : fail(400, failure(message("invalidRequest"), section));
}

function answer(outcome: SettleOutcome | ReopenOutcome, subject: Owner["subject"]) {
  if (outcome === "notFound") {
    notFound(subject);
  }
  if (outcome === "settled" || outcome === "reopened") {
    return done;
  }
  return fail(400, failure(message(outcome === "invalid" ? "invalidRequest" : outcome), section));
}

function settleActions({ subject, scopeOf }: Owner) {
  return {
    settle: async (event: IdEvent) => {
      const result = parseForm(settleInputSchema, await event.request.formData());
      if (!result.success) {
        return fail(400, invalid(result, section));
      }
      const by = signedInUser(event.locals).id;
      const outcome = await settle(getDb(), scopeOf(event), { by, ...result.data });
      return answer(outcome, subject);
    },
    reopenSettlement: async (event: IdEvent) =>
      answer(await reopen(getDb(), scopeOf(event)), subject),
    takeBackPayout: async (event: IdEvent) => {
      const shareId = postedId(shareIdSchema, await event.request.formData(), "shareId");
      const outcome = await takeBackPayout(getDb(), scopeOf(event), shareId);
      if (outcome === "notFound") {
        notFound("share");
      }
      return outcome === "takenBack" ? done : fail(400, failure(message(outcome), section));
    },
  };
}

export const settlementActions = {
  ...entryActions((event: IdEvent) => ({ gigId: gigOf(event) })),
  ...settleActions(onGig),
  refreshEstimate: refreshEstimateAction,
  engineerShare: engineerShareAction,
};

export const tourEntryActions = {
  ...entryActions((event: IdEvent) => ({
    tourId: routeId(tourIdSchema, event.params.id, "tour"),
  })),
  ...settleActions(onTour),
};

export const postedEntryActions = entryActions<RequestEvent>();
