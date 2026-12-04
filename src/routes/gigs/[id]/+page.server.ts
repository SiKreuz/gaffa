import { getChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import { answerReminderFor } from "#lib/discord/server/answerReminder.js";
import { withRequestRefresh } from "#lib/discord/server/requestActions.js";
import { playedGig } from "#lib/finance/split.js";
import { getGig, getGigNeighbours } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId, signedInUser } from "#lib/server/forms.js";
import { getDiscordAnswerReminder, getSettings } from "#lib/settings/server/settings.service.js";
import { getSetlist, listSetlistSources, listSongs } from "#lib/song/server/song.service.js";
import { withSoundEngineer } from "#lib/tech/tech.js";
import { listTours } from "#lib/tour/server/tour.service.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { can } from "#lib/user/permissions.js";
import { listCrew, listMembers } from "#lib/user/server/user.service.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";
import { gigActions } from "./actions.server";
import { crewData } from "./crew.server";
import { relatedData } from "./related.server";
import { sectionActions } from "./sections.server";

async function editorData(
  db: ReturnType<typeof getDb>,
  gigId: GigId,
  roles: Parameters<typeof can>[0],
) {
  const edit = can(roles, "edit");
  const [setlistSources, checklist, crew] = await Promise.all([
    edit ? listSetlistSources(db, gigId) : [],
    edit ? getChecklist(db, gigId) : null,
    edit ? listCrew(db) : [],
  ]);
  return { setlistSources, checklist, crew };
}

async function bandData(
  db: ReturnType<typeof getDb>,
  gigId: GigId,
  roles: Parameters<typeof can>[0],
) {
  const gig = await getGig(db, gigId);
  if (gig === undefined) {
    notFound("gig");
  }
  const [
    venues,
    cars,
    settings,
    tours,
    songs,
    setlist,
    members,
    discordAnswerReminder,
    neighbours,
  ] = await Promise.all([
    listVenues(db),
    listCars(db),
    getSettings(db),
    listTours(db),
    listSongs(db),
    getSetlist(db, gig.id),
    listMembers(db),
    getDiscordAnswerReminder(db),
    getGigNeighbours(db, gig.id),
  ]);
  const related = await relatedData(db, gig, settings);
  return {
    view: "band" as const,
    gig,
    venues,
    cars,
    settings,
    tours,
    songs,
    setlist,
    members,
    discordAnswerReminder,
    neighbours,
    payers: withSoundEngineer(members, gig.tech.soundEngineer),
    played: playedGig(gig, members, true, related.formerPlayers),
    ...related,
    ...(await editorData(db, gig.id, roles)),
    answerReminder: answerReminderFor(gig, members, now(), discordAnswerReminder),
  };
}

export const load: PageServerLoad = ({ params, locals }) => {
  const db = getDb();
  const user = signedInUser(locals);
  const gigId = routeId(gigIdSchema, params.id, "gig");
  return can(user.roles, "band") ? bandData(db, gigId, user.roles) : crewData(db, gigId, user.id);
};

export const actions: Actions = {
  ...sectionActions,
  ...gigActions,
  basics: withRequestRefresh(sectionActions.basics),
};
