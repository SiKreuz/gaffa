import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { gigIdSchema } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, routeId } from "#lib/server/forms.js";

import { announceGig } from "./reminder.service";
import { reminderContext } from "./reminderContext";

export async function announceAction({ params }: RequestEvent<{ id: string }>) {
  const id = routeId(gigIdSchema, params.id, "gig");
  const result = await announceGig(getDb(), id, reminderContext(now()));
  if (result === undefined) {
    notFound("gig");
  }
  if (!result.ok) {
    return fail(400, failure(message(result.message), "announce"));
  }
  return { section: "announce", success: true as const };
}
