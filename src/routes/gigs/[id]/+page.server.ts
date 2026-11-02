import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import {
  applyChecklistTemplate,
  getChecklist,
} from "#lib/checklist/server/gigChecklist.service.js";
import { toggleChecklistItemAction } from "#lib/checklist/server/toggleAction.js";
import { listContacts } from "#lib/contact/server/contact.service.js";
import { deleteGig, getGig } from "#lib/gig/server/gig.service.js";
import { linkContactAction, unlinkContactAction } from "#lib/gig/server/gigContactActions.js";
import { rsvpAction } from "#lib/gig/server/rsvpAction.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { getSetlist, listSongs } from "#lib/song/server/song.service.js";
import { listSoundEngineers } from "#lib/tech/server/soundEngineer.service.js";
import { listTours } from "#lib/tour/server/tour.service.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { can } from "#lib/user/permissions.js";
import { listMembers } from "#lib/user/server/user.service.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";
import { sectionActions } from "./sections.server";

export const load: PageServerLoad = async ({ params, locals }) => {
  const db = getDb();
  const gig = await getGig(db, params.id);
  if (gig === undefined) notFound("gig");
  const [
    venues,
    contacts,
    cars,
    settings,
    tours,
    soundEngineers,
    songs,
    setlist,
    members,
    checklist,
  ] = await Promise.all([
    listVenues(db),
    gig.venue ? listContacts(db, gig.venue.id) : [],
    listCars(db),
    getSettings(db),
    listTours(db),
    listSoundEngineers(db),
    listSongs(db),
    getSetlist(db, gig.id),
    listMembers(db),
    can(locals.user?.role, "edit") ? getChecklist(db, gig.id) : null,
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
    members,
    checklist,
  };
};

export const actions: Actions = {
  ...sectionActions,
  rsvp: rsvpAction,
  toggleChecklistItem: toggleChecklistItemAction,
  applyChecklistTemplate: async ({ params }) => {
    if (!(await applyChecklistTemplate(getDb(), params.id))) notFound("gig");
    return { section: "checklist", success: true as const };
  },
  linkContact: linkContactAction,
  unlinkContact: unlinkContactAction,
  delete: async ({ params }) => {
    await deleteGig(getDb(), params.id);
    redirect(303, resolve("/"));
  },
};
