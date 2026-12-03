import { z } from "zod";

import { scopeFields, scopeIds } from "#lib/finance/entryScope.js";
import type { ScopeIds } from "#lib/finance/entryScope.js";
import { entryScopeInputSchema } from "#lib/finance/finance.schema.js";
import type { ScopedEntry } from "#lib/finance/finance.types.js";
import type { EntryOutcome } from "#lib/finance/server/receipt.service.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import { message } from "#lib/server/forms.js";

import { done, refused } from "./tool";

export const targetSchema = z
  .discriminatedUnion("scope", [
    z.object({ scope: z.literal("gig"), gigId: gigIdSchema }),
    z.object({ scope: z.literal("tour"), tourId: tourIdSchema }),
    z.object({ scope: z.literal("band") }),
  ])
  .describe("What the money belongs to: a gig, a tour, or the band in general");

const refusals = {
  refused: "entryNotYours",
  unknownPerson: "personUnknown",
  settled: "entrySettled",
  checked: "entrySettled",
  booksLocked: "booksLocked",
} as const;

export function answered(outcome: EntryOutcome, saved: object) {
  if (outcome === "saved") {
    return done(saved);
  }
  if (outcome === "unbooked") {
    return done({ ...saved, bookedCleared: true });
  }
  return refused(
    outcome === "notFound" ? "Gig, tour or entry not found." : message(refusals[outcome], "en"),
  );
}

export function targetIds(target: z.output<typeof targetSchema>): ScopeIds {
  return scopeIds(target);
}

export function storedScopeIds(entry: ScopedEntry): ScopeIds {
  return scopeIds(entryScopeInputSchema.parse(scopeFields(entry.scope)));
}

export function entryRow(entry: ScopedEntry) {
  const { receipt: _receipt, heldBy, scope: _scope, ...fields } = entry;
  return { ...fields, heldById: heldBy?.id ?? null, ...storedScopeIds(entry) };
}
