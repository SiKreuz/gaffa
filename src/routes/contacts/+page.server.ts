import { fail, redirect } from "@sveltejs/kit";

import { parseForm, contactSchema } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { createContact, listContacts } from "#lib/server/services/contacts.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ contacts: await listContacts(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(contactSchema, await request.formData());
    if (!result.success) return fail(400, result);
    const id = await createContact(getDb(), result.data);
    redirect(303, `/contacts/${id}`);
  },
};
