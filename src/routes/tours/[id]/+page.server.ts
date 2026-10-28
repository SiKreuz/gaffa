import { resolve } from "$app/paths";
import { error, fail, redirect } from "@sveltejs/kit";

import { failure, invalid, parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { deleteTour, getTour, updateTour } from "#lib/tour/server/tour.service.js";
import { tourInputSchema } from "#lib/tour/tour.schema.js";
import { routeTour } from "#lib/travel/server/routing.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const tour = await getTour(db, params.id);
  if (tour === undefined) error(404, "Tour nicht gefunden");
  return { tour, settings: await getSettings(db) };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(tourInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result, "update"));
    if (!(await updateTour(getDb(), params.id, result.data))) error(404, "Tour nicht gefunden");
    return { section: "update", success: true as const };
  },
  route: async ({ params }) => {
    const result = await routeTour(getDb(), { ...config, fetch }, params.id);
    if (result === undefined) error(404, "Tour nicht gefunden");
    if (!result.ok) return fail(400, failure(result.message, "route"));
    return { section: "route", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteTour(getDb(), params.id);
    redirect(303, resolve("/tours"));
  },
};
