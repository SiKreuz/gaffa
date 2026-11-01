import { error, fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm, postedId } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";

import { toggleChecklistItemInputSchema } from "../checklist.schema";
import { toggleChecklistItem } from "./gigChecklist.service";

export async function toggleChecklistItemAction({ request, locals }: RequestEvent) {
  if (!locals.user) error(401, "Nicht angemeldet");
  const formData = await request.formData();
  const id = postedId(formData);
  const result = parseForm(toggleChecklistItemInputSchema, formData);
  if (!result.success) return fail(400, failure("Ungültige Anfrage", "checklist"));
  const outcome = await toggleChecklistItem(getDb(), {
    id,
    done: result.data.done,
    userId: locals.user.id,
  });
  if (outcome === "notFound") error(404, "Aufgabe nicht gefunden");
  if (outcome === "notTickable") {
    return fail(400, failure("Hakt sich automatisch ab", "checklist"));
  }
  return { section: "checklist", success: true as const };
}
