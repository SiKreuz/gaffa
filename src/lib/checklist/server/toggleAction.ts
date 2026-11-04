import { error, fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, postedId } from "#lib/server/forms.js";

import { toggleChecklistItemInputSchema } from "../checklist.schema";
import { toggleChecklistItem } from "./gigChecklist.service";

export async function toggleChecklistItemAction({ request, locals }: RequestEvent) {
  if (!locals.user) {
    error(401, message("notSignedIn"));
  }
  const formData = await request.formData();
  const id = postedId(formData);
  const result = parseForm(toggleChecklistItemInputSchema, formData);
  if (!result.success) {
    return fail(400, failure(message("invalidRequest"), "checklist"));
  }
  const outcome = await toggleChecklistItem(getDb(), {
    id,
    done: result.data.done,
    userId: locals.user.id,
  });
  if (outcome === "notFound") {
    notFound("task");
  }
  if (outcome === "notTickable") {
    return fail(400, failure(message("checksItself"), "checklist"));
  }
  return { section: "checklist", success: true as const };
}
