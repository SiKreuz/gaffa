import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { refreshEstimate } from "#lib/gig/server/frozenEstimate.service.js";
import { gigIdSchema, ledgerEntryIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, routeId, signedInUser } from "#lib/server/forms.js";

import { entryAccess } from "../entryAccess";
import { ledgerEntryInputSchema, submittedEntryInputSchema } from "../finance.schema";
import { addGigEntry, deleteGigEntry, updateGigEntry } from "./ledger.service";
import type { Actor, EntryOutcome } from "./receipt.service";

type GigEvent = RequestEvent<{ id: string }>;

const section = "settlement";
const saved = { section, success: true as const };

const refusals = {
  refused: "entryNotYours",
  unknownPerson: "personUnknown",
  settled: "entrySettled",
} as const;

const gigOf = (event: GigEvent) => routeId(gigIdSchema, event.params.id, "gig");

function actorOf(event: RequestEvent): Actor {
  const user = signedInUser(event.locals);
  return { id: user.id, access: entryAccess(user.role) };
}

function outcomeOf(result: EntryOutcome, subject: "gig" | "ledgerEntry") {
  if (result === "notFound") {
    notFound(subject);
  }
  return result === "saved" ? saved : fail(400, failure(message(refusals[result]), section));
}

async function addEntryAction(event: GigEvent) {
  const actor = actorOf(event);
  const result = parseForm(ledgerEntryInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  const by = { gigId: gigOf(event), actor };
  return outcomeOf(await addGigEntry(getDb(), config.dataDir, by, result.data), "gig");
}

async function updateEntryAction(event: GigEvent) {
  const actor = actorOf(event);
  const formData = await event.request.formData();
  const id = postedId(ledgerEntryIdSchema, formData);
  const result = parseForm(ledgerEntryInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  const target = { gigId: gigOf(event), id, actor };
  return outcomeOf(
    await updateGigEntry(getDb(), config.dataDir, target, result.data),
    "ledgerEntry",
  );
}

async function deleteEntryAction(event: GigEvent) {
  const actor = actorOf(event);
  const id = postedId(ledgerEntryIdSchema, await event.request.formData());
  const result = await deleteGigEntry(getDb(), config.dataDir, { gigId: gigOf(event), id, actor });
  return result === "deleted" ? saved : fail(400, failure(message(refusals[result]), section));
}

async function refreshEstimateAction(event: GigEvent) {
  const outcome = await refreshEstimate(getDb(), gigOf(event));
  if (outcome === "notFound") {
    notFound("gig");
  }
  return outcome === "refreshed" ? saved : fail(400, failure(message("invalidRequest"), section));
}

export async function submitEntryAction(event: RequestEvent) {
  const actor = actorOf(event);
  const result = parseForm(submittedEntryInputSchema, await event.request.formData());
  if (!result.success) {
    return fail(400, invalid(result, section));
  }
  const { gigId, ...input } = result.data;
  return outcomeOf(await addGigEntry(getDb(), config.dataDir, { gigId, actor }, input), "gig");
}

export const settlementActions = {
  addEntry: addEntryAction,
  updateEntry: updateEntryAction,
  deleteEntry: deleteEntryAction,
  refreshEstimate: refreshEstimateAction,
};
