import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { fileActions } from "#lib/attachment/server/fileActions.js";
import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { createContact } from "#lib/contact/server/contact.service.js";
import { parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound } from "#lib/server/forms.js";
import { deleteVenue, getVenue, updateVenue } from "#lib/venue/server/venue.service.js";
import { venueInputSchema } from "#lib/venue/venue.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const venue = await getVenue(db, params.id);
  if (venue === undefined) {
    notFound("venue");
  }
  return { venue, files: await listAttachments(db, { venueId: venue.id }) };
};

export const actions: Actions = {
  ...fileActions((venueId) => ({ venueId }), "venue"),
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
    if (
      (await createContact(getDb(), result.data, { kind: "venue", id: params.id })) === undefined
    ) {
      notFound("venue");
    }
    return { section: "contacts", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteVenue(getDb(), config.dataDir, params.id);
    redirect(303, resolve("/venues"));
  },
};
