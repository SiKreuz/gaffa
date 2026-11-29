import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { gigIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message, routeId } from "#lib/server/forms.js";
import { updateRoutes } from "#lib/travel/server/autoRoute.js";

import { deleteGig } from "./gigDelete.service";

export async function deleteGigAction({ params }: RequestEvent<{ id: string }>) {
  const gigId = routeId(gigIdSchema, params.id, "gig");
  if ((await deleteGig(getDb(), config.dataDir, gigId)) === "hasEntries") {
    return fail(400, failure(message("gigHasEntries"), "basics"));
  }
  await updateRoutes();
  redirect(303, resolve("/"));
}
