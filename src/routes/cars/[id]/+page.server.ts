import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { carIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";
import { carInputSchema } from "#lib/travel/car.schema.js";
import { deleteCar, getCar, updateCar } from "#lib/travel/server/car.service.js";

import type { Actions, PageServerLoad } from "./$types";

const carOf = (params: { id: string }) => routeId(carIdSchema, params.id, "car");

export const load: PageServerLoad = async ({ params }) => {
  const car = await getCar(getDb(), carOf(params));
  if (car === undefined) {
    notFound("car");
  }
  return { car };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(carInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "car"));
    }
    if (!(await updateCar(getDb(), carOf(params), result.data))) {
      notFound("car");
    }
    return { section: "car", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteCar(getDb(), carOf(params));
    redirect(303, resolve("/cars"));
  },
};
