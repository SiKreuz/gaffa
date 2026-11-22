import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { deleteContact, getContact, updateContact } from "#lib/contact/server/contact.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound } from "#lib/server/forms.js";
import { getVenue } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

const owned = (params: { id: string; contactId: string }) => ({
  owner: { kind: "venue", id: params.id } as const,
  id: params.contactId,
});

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const [venue, contact] = await Promise.all([
    getVenue(db, params.id),
    getContact(db, params.contactId),
  ]);
  if (venue === undefined || contact?.venueId !== venue.id) {
    notFound("contact");
  }
  return { venue: { id: venue.id, name: venue.name }, contact };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(contactInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    if (!(await updateContact(getDb(), owned(params), result.data))) {
      notFound("contact");
    }
    return { success: true };
  },
  delete: async ({ params }) => {
    await deleteContact(getDb(), owned(params));
    redirect(303, resolve("/venues/[id]", { id: params.id }));
  },
};
