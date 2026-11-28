import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { festivalLabel } from "#lib/festival/festival.js";
import { festivalInputSchema } from "#lib/festival/festival.schema.js";
import { createFestival, listFestivals } from "#lib/festival/server/festival.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const db = getDb();
  const [festivals, venues] = await Promise.all([listFestivals(db), listVenues(db)]);
  return { festivals, venues };
};

async function createFrom(request: Request) {
  const result = parseForm(festivalInputSchema, await request.formData());
  if (!result.success) {
    return { failure: invalid(result) };
  }
  const id = await createFestival(getDb(), result.data);
  if (id === undefined) {
    return {
      failure: invalid({
        errors: { name: "festivalNameTaken" },
        values: { ...result.data, venueId: result.data.venueId ?? "" },
      }),
    };
  }
  return { created: { id, name: festivalLabel(result.data), city: "" } };
}

export const actions: Actions = {
  create: async ({ request }) => {
    const outcome = await createFrom(request);
    if ("failure" in outcome) {
      return fail(400, outcome.failure);
    }
    redirect(303, resolve("/festivals/[id]", { id: outcome.created.id }));
  },
  quickCreate: async ({ request }) => {
    const outcome = await createFrom(request);
    return "failure" in outcome ? fail(400, outcome.failure) : outcome;
  },
};
