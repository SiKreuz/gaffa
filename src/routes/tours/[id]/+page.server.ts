import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { tourEntryActions } from "#lib/finance/server/settlementActions.js";
import { getTourBooks } from "#lib/finance/server/tourBooks.service.js";
import { failure, parseForm } from "#lib/forms.js";
import { keepingTourEstimatesCurrent } from "#lib/gig/server/frozenEstimate.service.js";
import { tourIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, routeId } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { getTour, updateTour, updateTourTravel } from "#lib/tour/server/tour.service.js";
import { deleteTourAndReroute } from "#lib/tour/server/tourDelete.service.js";
import { tourInputSchema, tourTravelInputSchema } from "#lib/tour/tour.schema.js";
import { updateRoutes } from "#lib/travel/server/autoRoute.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { listMembers, listPeople } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";

const tourOf = (params: { id: string }) => routeId(tourIdSchema, params.id, "tour");

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const id = tourOf(params);
  const tour = await getTour(db, id);
  if (tour === undefined) {
    notFound("tour");
  }
  const lookups = await Promise.allKeyed({
    cars: listCars(db),
    settings: getSettings(db),
    books: getTourBooks(db, id),
    people: listPeople(db),
    members: listMembers(db),
  });
  return { tour, ...lookups };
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
    const db = getDb();
    const id = tourOf(params);
    const saved = await keepingTourEstimatesCurrent(db, id, () =>
      updateTourTravel(db, id, result.data),
    );
    if (!saved) {
      notFound("tour");
    }
    return { section: "travel", success: true as const };
  },
  delete: async ({ params }) => {
    if ((await deleteTourAndReroute(getDb(), tourOf(params), updateRoutes)) === "hasEntries") {
      return fail(400, failure(message("tourHasEntries"), "update"));
    }
    redirect(303, resolve("/tours"));
  },
  ...tourEntryActions,
};
