import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { actInputSchema } from "#lib/act/act.schema.js";
import { createAct, listActs } from "#lib/act/server/act.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ acts: await listActs(getDb()) });

async function createFrom(request: Request) {
  const result = parseForm(actInputSchema, await request.formData());
  if (!result.success) {
    return { failure: invalid(result) };
  }
  const id = await createAct(getDb(), result.data);
  if (id === undefined) {
    return { failure: invalid({ errors: { name: "actNameTaken" }, values: result.data }) };
  }
  return { created: { id, name: result.data.name, city: result.data.city } };
}

export const actions: Actions = {
  create: async ({ request }) => {
    const outcome = await createFrom(request);
    if ("failure" in outcome) {
      return fail(400, outcome.failure);
    }
    redirect(303, resolve("/acts/[id]", { id: outcome.created.id }));
  },
  quickCreate: async ({ request }) => {
    const outcome = await createFrom(request);
    return "failure" in outcome ? fail(400, outcome.failure) : outcome;
  },
};
