import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { createContact } from "#lib/contact/server/contact.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound } from "#lib/server/forms.js";
import { deleteVenue, getVenue, updateVenue } from "#lib/venue/server/venue.service.js";
import { venueInputSchema } from "#lib/venue/venue.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const venue = await getVenue(getDb(), params.id);
  if (venue === undefined) {
    notFound("venue");
  }
  return { venue };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(venueInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "venue"));
    }
    if (!(await updateVenue(getDb(), params.id, result.data))) {
      notFound("venue");
    }
    return { section: "venue", success: true as const };
  },
  createContact: async ({ params, request }) => {
    const result = parseForm(contactInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "contacts"));
    }
    if ((await createContact(getDb(), params.id, result.data)) === undefined) {
      notFound("venue");
    }
    return { section: "contacts", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteVenue(getDb(), params.id);
    redirect(303, resolve("/venues"));
  },
};
