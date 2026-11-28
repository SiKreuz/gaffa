import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";
import { prepareVenueInBackground } from "#lib/travel/server/autoRoute.js";
import { createVenue, listVenues } from "#lib/venue/server/venue.service.js";
import { venueInputSchema } from "#lib/venue/venue.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ venues: await listVenues(getDb()) });

async function createFrom(request: Request) {
  const result = parseForm(venueInputSchema, await request.formData());
  if (!result.success) {
    return { failure: invalid(result) };
  }
  const id = await createVenue(getDb(), result.data);
  prepareVenueInBackground(id);
  return { created: { id, name: result.data.name, city: result.data.city } };
}

export const actions: Actions = {
  create: async ({ request }) => {
    const outcome = await createFrom(request);
    if ("failure" in outcome) {
      return fail(400, outcome.failure);
    }
    redirect(303, resolve("/venues/[id]", { id: outcome.created.id }));
  },
  quickCreate: async ({ request }) => {
    const outcome = await createFrom(request);
    return "failure" in outcome ? fail(400, outcome.failure) : outcome;
  },
};
