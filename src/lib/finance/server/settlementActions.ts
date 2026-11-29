import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { refreshEstimate } from "#lib/gig/server/frozenEstimate.service.js";
import { gigIdSchema, ledgerEntryIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, routeId, signedInUser } from "#lib/server/forms.js";

import { ledgerEntryInputSchema } from "../finance.schema";
import { addGigEntry, deleteGigEntry, updateGigEntry } from "./ledger.service";

type GigEvent = RequestEvent<{ id: string }>;

const section = "settlement";
const saved = { section, success: true as const };

const gigOf = (event: GigEvent) => routeId(gigIdSchema, event.params.id, "gig");

async function addEntryAction(event: GigEvent) {
  const user = signedInUser(event.locals);
  const result = parseForm(ledgerEntryInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  const by = { gigId: gigOf(event), createdById: user.id };
  if (!(await addGigEntry(getDb(), by, result.data))) {
    notFound("gig");
  }
  return saved;
}

async function updateEntryAction(event: GigEvent) {
  const formData = await event.request.formData();
  const id = postedId(ledgerEntryIdSchema, formData);
  const result = parseForm(ledgerEntryInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  if (!(await updateGigEntry(getDb(), { gigId: gigOf(event), id }, result.data))) {
    notFound("ledgerEntry");
  }
  return saved;
}

async function deleteEntryAction(event: GigEvent) {
  const id = postedId(ledgerEntryIdSchema, await event.request.formData());
  await deleteGigEntry(getDb(), { gigId: gigOf(event), id });
  return saved;
}

async function refreshEstimateAction(event: GigEvent) {
  const outcome = await refreshEstimate(getDb(), gigOf(event));
  if (outcome === "notFound") {
    notFound("gig");
  }
  return outcome === "refreshed" ? saved : fail(400, failure(message("invalidRequest"), section));
}

export const settlementActions = {
  addEntry: addEntryAction,
  updateEntry: updateEntryAction,
  deleteEntry: deleteEntryAction,
  refreshEstimate: refreshEstimateAction,
};
