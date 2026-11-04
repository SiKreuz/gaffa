import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, message } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import {
  deleteTour,
  getTour,
  updateTour,
  updateTourTravel,
} from "#lib/tour/server/tour.service.js";
import { tourInputSchema, tourTravelInputSchema } from "#lib/tour/tour.schema.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { routeTour } from "#lib/travel/server/routing.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const tour = await getTour(db, params.id);
  if (tour === undefined) {
    notFound("tour");
  }
  return { tour, cars: await listCars(db), settings: await getSettings(db) };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(tourInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "update"));
    }
    if (!(await updateTour(getDb(), params.id, result.data))) {
      notFound("tour");
    }
    return { section: "update", success: true as const };
  },
  travel: async ({ params, request }) => {
    const result = parseForm(tourTravelInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "travel"));
    }
    if (!(await updateTourTravel(getDb(), params.id, result.data))) {
      notFound("tour");
    }
    return { section: "travel", success: true as const };
  },
  route: async ({ params }) => {
    const result = await routeTour(getDb(), { ...config, fetch }, params.id);
    if (result === undefined) {
      notFound("tour");
    }
    if (!result.ok) {
      return fail(400, failure(`${result.stop}: ${message(result.message)}`, "route"));
    }
    return { section: "route", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteTour(getDb(), params.id);
    redirect(303, resolve("/tours"));
  },
};
