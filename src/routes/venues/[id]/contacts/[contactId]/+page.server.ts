import { resolve } from "$app/paths";
import { error, fail, redirect } from "@sveltejs/kit";

import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { deleteContact, getContact, updateContact } from "#lib/contact/server/contact.service.js";
import { invalid, parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { getVenue } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const [venue, contact] = await Promise.all([
    getVenue(db, params.id),
    getContact(db, params.contactId),
  ]);
  if (venue === undefined || contact?.venueId !== venue.id) error(404, "Kontakt nicht gefunden");
  return { venue: { id: venue.id, name: venue.name }, contact };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(contactInputSchema, await request.formData());
    if (!result.success) return fail(400, invalid(result));
    if (!(await updateContact(getDb(), params.contactId, result.data))) {
      error(404, "Kontakt nicht gefunden");
    }
    return { success: true };
  },
  delete: async ({ params }) => {
    await deleteContact(getDb(), params.contactId);
    redirect(303, resolve("/venues/[id]", { id: params.id }));
  },
};
