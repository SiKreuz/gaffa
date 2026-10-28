import { resolve } from "$app/paths";
import { error, fail, redirect } from "@sveltejs/kit";

import { invalid, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { deleteVenue, getVenue, updateVenue } from "#lib/venue/server/venue.service.js";
import { venueInputSchema } from "#lib/venue/venue.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const venue = await getVenue(getDb(), params.id);
  if (venue === undefined) error(404, "Venue nicht gefunden");
  return { venue };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(venueInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result));
    if (!(await updateVenue(getDb(), params.id, result.data))) error(404, "Venue nicht gefunden");
    return { success: true };
  },
  delete: async ({ params }) => {
    await deleteVenue(getDb(), params.id);
    redirect(303, resolve("/venues"));
  },
};
