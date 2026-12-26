import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { listActs } from "#lib/act/server/act.service.js";
import { listOptions } from "#lib/booking/server/booking.service.js";
import { listAllContacts } from "#lib/contact/server/contact.service.js";
import { requestPlan } from "#lib/discord/request.js";
import { announceNewGig } from "#lib/discord/server/newGig.service.js";
import { reminderContext } from "#lib/discord/server/reminderContext.js";
import { listFestivals } from "#lib/festival/server/festival.service.js";
import { parseForm } from "#lib/forms.js";
import { announcesGig, newGigErrors, newGigHome, newGigQuery } from "#lib/gig/newGig.js";
import { newGigInputSchema } from "#lib/gig/newGig.schema.js";
import { createGigs } from "#lib/gig/server/gigCreation.service.js";
import { currentDay, dayText, now } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { invalid, signedInUser } from "#lib/server/forms.js";
import { getDiscordConfig, getSettings } from "#lib/settings/server/settings.service.js";
import { listTourChoices } from "#lib/tour/server/tour.service.js";
import { updateRoutes } from "#lib/travel/server/autoRoute.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const db = getDb();
  const { settings, discord, venues, acts, festivals, contacts, tours } = await Promise.allKeyed({
    settings: getSettings(db),
    discord: getDiscordConfig(db),
    venues: listVenues(db),
    acts: listActs(db),
    festivals: listFestivals(db),
    contacts: listAllContacts(db),
    tours: listTourChoices(db),
  });
  return {
    ...newGigQuery(url.searchParams),
    choices: {
      options: await listOptions(db, settings, currentDay()),
      venues,
      acts,
      festivals,
      contacts,
      tours,
      answerDays: settings.answerDays,
      request: requestPlan({ ...discord, connected: discord.webhookUrl !== "" }),
    },
  };
};

export const actions: Actions = {
  default: async ({ request, locals }) => {
    const result = parseForm(newGigInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    const db = getDb();
    const user = signedInUser(locals);
    const today = dayText(currentDay());
    const ids = await createGigs(db, result.data, { userId: user.id, today });
    if (typeof ids === "string") {
      return fail(400, invalid({ errors: newGigErrors(ids, result.data.to), values: {} }));
    }
    await updateRoutes(ids);
    const { stage: status } = result.data;
    for (const gigId of announcesGig(result.data, today) ? ids : []) {
      // oxlint-disable-next-line no-await-in-loop -- Discord posts go out one after another
      await announceNewGig(db, { gigId, status, actorName: user.name }, reminderContext(now()));
    }
    const [first] = ids;
    if (ids.length === 1 && first !== undefined) {
      redirect(303, resolve("/gigs/[id]", { id: first }));
    }
    redirect(303, resolve(newGigHome(status)));
  },
};
