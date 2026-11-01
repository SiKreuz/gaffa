import { resolve } from "$app/paths";
import { error, redirect } from "@sveltejs/kit";

import {
  applyChecklistTemplate,
  getChecklist,
} from "#lib/checklist/server/gigChecklist.service.js";
import { toggleChecklistItemAction } from "#lib/checklist/server/toggleAction.js";
import { listContacts } from "#lib/contact/server/contact.service.js";
import { postedId } from "#lib/forms.js";
import { deleteGig, getGig, unlinkContact } from "#lib/gig/server/gig.service.js";
import { rsvpAction } from "#lib/gig/server/rsvpAction.js";
import { getDb } from "#lib/server/context.js";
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
  if (gig === undefined) error(404, "Gig nicht gefunden");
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
    listContacts(db),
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
    if (!(await applyChecklistTemplate(getDb(), params.id))) error(404, "Gig nicht gefunden");
    return { section: "checklist", success: true as const };
  },
  unlinkContact: async ({ params, request }) => {
    const contactId = postedId(await request.formData(), "contactId");
    await unlinkContact(getDb(), params.id, contactId);
    return { section: "contacts", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteGig(getDb(), params.id);
    redirect(303, resolve("/"));
  },
};
