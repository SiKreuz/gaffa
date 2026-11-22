import { listGigFiles } from "#lib/attachment/server/attachment.service.js";
import { listSameDateOptions } from "#lib/booking/server/booking.service.js";
import { getChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import { listContacts } from "#lib/contact/server/contact.service.js";
import { answerReminderFor } from "#lib/discord/answerReminder.js";
import { withRequestRefresh } from "#lib/discord/server/requestActions.js";
import { getGig, getGigNeighbours } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import {
  getDiscordAnswerReminderDays,
  getSettings,
} from "#lib/settings/server/settings.service.js";
import { getSetlist, listSetlistSources, listSongs } from "#lib/song/server/song.service.js";
import { listTours } from "#lib/tour/server/tour.service.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { can } from "#lib/user/permissions.js";
import { listCrew, listMembers } from "#lib/user/server/user.service.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";
import { gigActions } from "./actions.server";
import { crewData } from "./crew.server";
import { sectionActions } from "./sections.server";

async function editorData(
  db: ReturnType<typeof getDb>,
  gigId: string,
  role: Parameters<typeof can>[0],
) {
  const edit = can(role, "edit");
  const [setlistSources, checklist, crew] = await Promise.all([
    edit ? listSetlistSources(db, gigId) : [],
    edit ? getChecklist(db, gigId) : null,
    edit ? listCrew(db) : [],
  ]);
  return { setlistSources, checklist, crew };
}

type OptionsArgs = Parameters<typeof listSameDateOptions>;

async function relatedData(
  db: OptionsArgs[0],
  gig: OptionsArgs[2] & Parameters<typeof listGigFiles>[1],
  settings: OptionsArgs[1],
) {
  const [files, sameDateOptions] = await Promise.all([
    listGigFiles(db, gig),
    listSameDateOptions(db, settings, gig),
  ]);
  return { ...files, sameDateOptions };
}

async function bandData(
  db: ReturnType<typeof getDb>,
  gigId: string,
  role: Parameters<typeof can>[0],
) {
  const gig = await getGig(db, gigId);
  if (gig === undefined) {
    notFound("gig");
  }
  const [
    venues,
    contacts,
    cars,
    settings,
    tours,
    songs,
    setlist,
    members,
    discordAnswerReminderDays,
    neighbours,
  ] = await Promise.all([
    listVenues(db),
    gig.venue ? listContacts(db, gig.venue.id) : [],
    listCars(db),
    getSettings(db),
    listTours(db),
    listSongs(db),
    getSetlist(db, gig.id),
    listMembers(db),
    getDiscordAnswerReminderDays(db),
    getGigNeighbours(db, gig.id),
  ]);
  return {
    view: "band" as const,
    gig,
    venues,
    contacts,
    cars,
    settings,
    tours,
    songs,
    setlist,
    members,
    discordAnswerReminderDays,
    neighbours,
    ...(await relatedData(db, gig, settings)),
    ...(await editorData(db, gig.id, role)),
    answerReminder: answerReminderFor(gig, members, new Date(), discordAnswerReminderDays),
  };
}

export const load: PageServerLoad = ({ params, locals }) => {
  const db = getDb();
  const role = locals.user?.role;
  return can(role, "band") ? bandData(db, params.id, role) : crewData(db, params.id);
};

export const actions: Actions = {
  ...sectionActions,
  ...gigActions,
  basics: withRequestRefresh(sectionActions.basics),
};
