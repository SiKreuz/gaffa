import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { announceRequest } from "#lib/discord/server/request.service.js";
import { reminderContext } from "#lib/discord/server/schedule.js";
import { todayIso } from "#lib/format.js";
import { parseForm } from "#lib/forms.js";
import { defaultAnswerBy } from "#lib/gig/gig.js";
import { newGigInputSchema } from "#lib/gig/gig.schema.js";
import { createGig } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { findOrCreateVenue, listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ venues: await listVenues(getDb()) });

export const actions: Actions = {
  default: async ({ request }) => {
    const result = parseForm(newGigInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const { title, date, venueName } = result.data;
    const db = getDb();
    const venueId = venueName === "" ? null : await findOrCreateVenue(db, venueName);
    const { answerDays } = await getSettings(db);
    const answerBy = defaultAnswerBy(todayIso(), date, answerDays);
    const id = await createGig(db, { title: title || venueName, date, venueId, answerBy });
    await announceRequest(db, id, reminderContext(new Date()));
    redirect(303, resolve("/gigs/[id]", { id }));
  },
};
