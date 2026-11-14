import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import { getChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import { listContacts } from "#lib/contact/server/contact.service.js";
import { answerReminderFor } from "#lib/discord/answerReminder.js";
import { withRequestRefresh } from "#lib/discord/server/requestActions.js";
import { deleteGig, getGig } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import {
  getDiscordAnswerReminderDays,
  getSettings,
} from "#lib/settings/server/settings.service.js";
import { getSetlist, listSetlistSources, listSongs } from "#lib/song/server/song.service.js";
import { listSoundEngineers } from "#lib/tech/server/soundEngineer.service.js";
import { listTours } from "#lib/tour/server/tour.service.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { can } from "#lib/user/permissions.js";
import { listMembers } from "#lib/user/server/user.service.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";
import { gigActions } from "./actions.server";
import { sectionActions } from "./sections.server";

export const load: PageServerLoad = async ({ params, locals }) => {
  const db = getDb();
  const gig = await getGig(db, params.id);
  if (gig === undefined) {
    notFound("gig");
  }
  const [
    venues,
    contacts,
    cars,
    settings,
    tours,
    soundEngineers,
    songs,
    setlist,
    setlistSources,
    members,
    checklist,
    discordAnswerReminderDays,
  ] = await Promise.all([
    listVenues(db),
    gig.venue ? listContacts(db, gig.venue.id) : [],
    listCars(db),
    getSettings(db),
    listTours(db),
    listSoundEngineers(db),
    listSongs(db),
    getSetlist(db, gig.id),
    can(locals.user?.role, "edit") ? listSetlistSources(db, gig.id) : [],
    listMembers(db),
    can(locals.user?.role, "edit") ? getChecklist(db, gig.id) : null,
    getDiscordAnswerReminderDays(db),
  ]);
  return {
    gig,
    venues,
    contacts,
    cars,
    settings,
    tours,
    soundEngineers,
    songs,
    setlist,
    setlistSources,
    members,
    checklist,
    discordAnswerReminderDays,
    answerReminder: answerReminderFor(gig, members, new Date(), discordAnswerReminderDays),
  };
};

export const actions: Actions = {
  ...sectionActions,
  ...gigActions,
  basics: withRequestRefresh(sectionActions.basics),
  delete: async ({ params }) => {
    await deleteGig(getDb(), params.id);
    redirect(303, resolve("/"));
  },
};
