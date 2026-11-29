import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { listAttachments } from "#lib/attachment/server/attachment.service.js";
import { fileActions } from "#lib/attachment/server/fileActions.js";
import { listAllContacts } from "#lib/contact/server/contact.service.js";
import { contactActions } from "#lib/contact/server/contactActions.js";
import { parseForm } from "#lib/forms.js";
import { venueIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";
import { prepareVenueInBackground, rerouteAround } from "#lib/travel/server/autoRoute.js";
import { deleteVenue, getVenue, updateVenue } from "#lib/venue/server/venue.service.js";
import { venueInputSchema } from "#lib/venue/venue.schema.js";

import type { Actions, PageServerLoad } from "./$types";

const venueId = (id: string) => routeId(venueIdSchema, id, "venue");

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const venue = await getVenue(db, venueId(params.id));
  if (venue === undefined) {
    notFound("venue");
  }
  const [files, contactChoices] = await Promise.all([
    listAttachments(db, { venueId: venue.id }),
    listAllContacts(db),
  ]);
  return { venue, files, contactChoices };
};

export const actions: Actions = {
  ...contactActions("venue"),
  ...fileActions("venue"),
  update: async ({ params, request }) => {
    const result = parseForm(venueInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "venue"));
    }
    const id = venueId(params.id);
    const saved = await updateVenue(getDb(), id, result.data);
    if (saved === false) {
      notFound("venue");
    }
    if (saved.moved) {
      prepareVenueInBackground(id);
      await rerouteAround(id);
    }
    return { section: "venue", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteVenue(getDb(), config.dataDir, venueId(params.id));
    redirect(303, resolve("/venues"));
  },
};
