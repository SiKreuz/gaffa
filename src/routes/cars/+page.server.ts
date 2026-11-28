import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";
import { carInputSchema } from "#lib/travel/car.schema.js";
import { createCar, listCars } from "#lib/travel/server/car.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ cars: await listCars(getDb()) });

export const actions: Actions = {
  create: async ({ request }) => {
    const result = parseForm(carInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const id = await createCar(getDb(), result.data);
    redirect(303, resolve("/cars/[id]", { id }));
  },
};
