import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound } from "#lib/server/forms.js";

import { announceGig } from "./reminder.service";
import { reminderContext } from "./schedule";

export async function announceAction({ params }: RequestEvent<{ id: string }>) {
  const result = await announceGig(getDb(), params.id, reminderContext(new Date()));
  if (result === undefined) {
    notFound("gig");
  }
  if (!result.ok) {
    return fail(400, failure(message(result.message), "announce"));
  }
  return { section: "announce", success: true as const };
}
