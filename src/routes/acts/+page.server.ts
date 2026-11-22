import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { actInputSchema } from "#lib/act/act.schema.js";
import { createAct, listActs } from "#lib/act/server/act.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ acts: await listActs(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(actInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const id = await createAct(getDb(), result.data);
    if (id === undefined) {
      return fail(400, invalid({ errors: { name: "actNameTaken" }, values: result.data }));
    }
    redirect(303, resolve("/acts/[id]", { id }));
  },
};
