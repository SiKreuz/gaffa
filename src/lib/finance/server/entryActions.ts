import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import type { FormResult } from "#lib/forms.js";
import { ledgerEntryIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, postedId, signedInUser } from "#lib/server/forms.js";

import { entryAccess } from "../entryAccess";
import { scopeIds } from "../entryScope";
import type { ScopeIds } from "../entryScope";
import {
  entryScopeInputSchema,
  ledgerEntryInputSchema,
  submittedEntryInputSchema,
} from "../finance.schema";
import type { LedgerEntryInput } from "../finance.schema";
import { addEntry, deleteEntry, updateEntry } from "./ledger.service";
import type { Actor, EntryOutcome } from "./receipt.service";

const section = "settlement";
const saved = { section, success: true as const };

const refusals = {
  refused: "entryNotYours",
  unknownPerson: "personUnknown",
  settled: "entrySettled",
  checked: "entrySettled",
  booksLocked: "booksLocked",
} as const;

type ScopeSource<Event extends RequestEvent> = (event: Event) => ScopeIds;

function actorOf(event: RequestEvent): Actor {
  const user = signedInUser(event.locals);
  return { id: user.id, access: entryAccess(user.roles) };
}

function subjectOf(scope: ScopeIds) {
  if (scope.gigId !== undefined) {
    return "gig";
  }
  return scope.tourId === undefined ? "ledgerEntry" : "tour";
}

function outcomeOf(result: EntryOutcome, subject: "gig" | "tour" | "ledgerEntry") {
  if (result === "notFound") {
    notFound(subject);
  }
  if (result === "unbooked") {
    return { ...saved, bookedCleared: true as const };
  }
  return result === "saved" ? saved : fail(400, failure(message(refusals[result]), section));
}

function parseEntry(
  formData: FormData,
  fixed: ScopeIds | undefined,
): FormResult<{ scope: ScopeIds; input: LedgerEntryInput }> {
  if (fixed !== undefined) {
    const result = parseForm(ledgerEntryInputSchema, formData);
    return result.success ? { success: true, data: { scope: fixed, input: result.data } } : result;
  }
  const result = parseForm(submittedEntryInputSchema, formData);
  return result.success
    ? { success: true, data: { scope: scopeIds(result.data), input: result.data } }
    : result;
}

function parseScope(formData: FormData, fixed: ScopeIds | undefined): FormResult<ScopeIds> {
  if (fixed !== undefined) {
    return { success: true, data: fixed };
  }
  const result = parseForm(entryScopeInputSchema, formData);
  return result.success ? { success: true, data: scopeIds(result.data) } : result;
}

export function entryActions<Event extends RequestEvent>(scopeOf?: ScopeSource<Event>) {
  return {
    addEntry: async (event: Event) => {
      const actor = actorOf(event);
      const result = parseEntry(await event.request.formData(), scopeOf?.(event));
      if (!result.success) {
        return fail(400, invalid(result, section));
      }
      const { scope, input } = result.data;
      const outcome = await addEntry(getDb(), config.dataDir, { ...scope, actor }, input);
      return outcomeOf(outcome, subjectOf(scope));
    },
    updateEntry: async (event: Event) => {
      const actor = actorOf(event);
      const formData = await event.request.formData();
      const id = postedId(ledgerEntryIdSchema, formData);
      const result = parseEntry(formData, scopeOf?.(event));
      if (!result.success) {
        return fail(400, invalid(result, section));
      }
      const { scope, input } = result.data;
      const target = { ...scope, id, actor };
      return outcomeOf(await updateEntry(getDb(), config.dataDir, target, input), "ledgerEntry");
    },
    deleteEntry: async (event: Event) => {
      const actor = actorOf(event);
      const formData = await event.request.formData();
      const id = postedId(ledgerEntryIdSchema, formData);
      const scope = parseScope(formData, scopeOf?.(event));
      if (!scope.success) {
        return fail(400, invalid(scope, section));
      }
      const target = { ...scope.data, id, actor };
      const result = await deleteEntry(getDb(), config.dataDir, target);
      return result === "deleted" ? saved : fail(400, failure(message(refusals[result]), section));
    },
  };
}
