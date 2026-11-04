import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";
import { createVenue, listVenues } from "#lib/venue/server/venue.service.js";
import { venueInputSchema } from "#lib/venue/venue.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ venues: await listVenues(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(venueInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const id = await createVenue(getDb(), result.data);
    redirect(303, resolve("/venues/[id]", { id }));
  },
};
