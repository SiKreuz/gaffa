import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { tourIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import {
  deleteTour,
  getTour,
  updateTour,
  updateTourTravel,
} from "#lib/tour/server/tour.service.js";
import { tourInputSchema, tourTravelInputSchema } from "#lib/tour/tour.schema.js";
import { listCars } from "#lib/travel/server/car.service.js";

import type { Actions, PageServerLoad } from "./$types";

const tourOf = (params: { id: string }) => routeId(tourIdSchema, params.id, "tour");

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const tour = await getTour(db, tourOf(params));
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
    if (!(await updateTour(getDb(), tourOf(params), result.data))) {
      notFound("tour");
    }
    return { section: "update", success: true as const };
  },
  travel: async ({ params, request }) => {
    const result = parseForm(tourTravelInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "travel"));
    }
    if (!(await updateTourTravel(getDb(), tourOf(params), result.data))) {
      notFound("tour");
    }
    return { section: "travel", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteTour(getDb(), tourOf(params));
    redirect(303, resolve("/tours"));
  },
};
