import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { defaultFollowUpWeeks, requestStart } from "#lib/booking/booking.js";
import { requestPlan } from "#lib/discord/request.js";
import { announceNewGig } from "#lib/discord/server/newGig.service.js";
import { reminderContext } from "#lib/discord/server/reminderContext.js";
import { todayIso } from "#lib/format.js";
import { parseForm } from "#lib/forms.js";
import { newGigInputSchema } from "#lib/gig/gig.schema.js";
import { createNewGig } from "#lib/gig/server/newGig.service.js";
import { getDb } from "#lib/server/context.js";
import { invalid, signedInUser } from "#lib/server/forms.js";
import { getDiscordConfig, getSettings } from "#lib/settings/server/settings.service.js";
import { updateRoutes } from "#lib/travel/server/autoRoute.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const db = getDb();
  const [venues, settings, discord] = await Promise.all([
    listVenues(db),
    getSettings(db),
    getDiscordConfig(db),
  ]);
  return {
    venues,
    answerDays: settings.answerDays,
    request: requestPlan({ ...discord, connected: discord.webhookUrl !== "" }),
  };
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    const result = parseForm(newGigInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const { title, date, status, answerBy, venueId } = result.data;
    const db = getDb();
    const user = signedInUser(locals);
    const asked =
      status === "requested"
        ? {
            requestedById: user.id,
            ...requestStart({ today: todayIso(), date, weeks: defaultFollowUpWeeks }),
          }
        : {};
    const created = await createNewGig(db, result.data, asked);
    if (created === "unknownVenue") {
      const values = { title, date, status, answerBy: answerBy ?? "", venueId: "" };
      return fail(400, invalid({ errors: { venueId: "venueGone" }, values }));
    }
    if (created === "pastDate") {
      const values = { title, date, status, answerBy: answerBy ?? "", venueId: venueId ?? "" };
      return fail(400, invalid({ errors: { date: "pastDate" }, values }));
    }
    const { id } = created;
    await updateRoutes([id]);
    const announced = { gigId: id, status, actorName: user.name };
    await announceNewGig(db, announced, reminderContext(new Date()));
    redirect(303, resolve("/gigs/[id]", { id }));
  },
};
