import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { createContact, listContacts } from "#lib/contact/server/contact.service.js";
import { invalid, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ contacts: await listContacts(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(contactInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result));
    const id = await createContact(getDb(), result.data);
    redirect(303, resolve("/contacts/[id]", { id }));
  },
};
