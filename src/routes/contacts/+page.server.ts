import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { createContact, listContactDirectory } from "#lib/contact/server/contact.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  contacts: await listContactDirectory(getDb()),
});

async function createFrom(request: Request) {
  const result = parseForm(contactInputSchema, await request.formData());
  if (!result.success) {
    return { failure: invalid(result) };
  }
  const id = await createContact(getDb(), result.data);
  return { created: { id, name: result.data.name, city: "" } };
}

export const actions: Actions = {
  create: async ({ request }) => {
    const outcome = await createFrom(request);
    if ("failure" in outcome) {
      return fail(400, outcome.failure);
    }
    redirect(303, resolve("/contacts/[id]", { id: outcome.created.id }));
  },
  quickCreate: async ({ request }) => {
    const outcome = await createFrom(request);
    return "failure" in outcome ? fail(400, outcome.failure) : outcome;
  },
};
