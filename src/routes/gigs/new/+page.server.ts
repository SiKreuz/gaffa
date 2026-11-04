import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { newGigInputSchema } from "#lib/gig/gig.schema.js";
import { createGig } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";
import { findOrCreateVenue, listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ venues: await listVenues(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(newGigInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const { title, date, status, venueName } = result.data;
    const db = getDb();
    const venueId = venueName === "" ? null : await findOrCreateVenue(db, venueName);
    const id = await createGig(db, { title: title || venueName, date, status, venueId });
    redirect(303, resolve("/gigs/[id]", { id }));
  },
};
