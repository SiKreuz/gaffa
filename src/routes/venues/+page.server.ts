import { fail, redirect } from "@sveltejs/kit";

import { parseForm, venueSchema } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { createVenue, listVenues } from "#lib/server/services/venues.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ venues: await listVenues(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(venueSchema, await request.formData());
    if (!result.success) return fail(400, result);
    const id = await createVenue(getDb(), result.data);
    redirect(303, `/venues/${id}`);
  },
};
