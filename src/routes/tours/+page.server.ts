import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";
import { createTour, listTours } from "#lib/tour/server/tour.service.js";
import { tourInputSchema } from "#lib/tour/tour.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ tours: await listTours(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(tourInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const id = await createTour(getDb(), result.data);
    redirect(303, resolve("/tours/[id]", { id }));
  },
};
