import { getChecklist } from "#lib/checklist/server/gigChecklist.service.js";
import { answerReminderFor } from "#lib/discord/server/answerReminder.js";
import { withRequestRefresh } from "#lib/discord/server/requestActions.js";
import { playedGig } from "#lib/finance/split.js";
import { listCrewReplies } from "#lib/gig/server/crewOffer.service.js";
import { getGig, getGigNeighbours } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId, signedInUser } from "#lib/server/forms.js";
import { getDiscordAnswerReminder, getSettings } from "#lib/settings/server/settings.service.js";
import { getSetlist, listSetlistSources, listSongs } from "#lib/song/server/song.service.js";
import { withSoundEngineers } from "#lib/tech/tech.js";
import { listTours } from "#lib/tour/server/tour.service.js";
import { listCars } from "#lib/travel/server/car.service.js";
import { can } from "#lib/user/permissions.js";
import { listCrew, listMembers } from "#lib/user/server/user.service.js";
import { listVenues } from "#lib/venue/server/venue.service.js";

import type { Actions, PageServerLoad } from "./$types";
import { gigActions } from "./actions.server";
import { crewPage } from "./crew.server";
import { relatedData } from "./related.server";
import { sectionActions } from "./sections.server";

async function editorData(
  db: ReturnType<typeof getDb>,
  gigId: GigId,
  roles: Parameters<typeof can>[0],
) {
  const edit = can(roles, "edit");
  const [setlistSources, checklist, crew, crewReplies] = await Promise.all([
    edit ? listSetlistSources(db, gigId) : [],
    edit ? getChecklist(db, gigId) : null,
    edit ? listCrew(db) : [],
    edit ? listCrewReplies(db, gigId) : [],
  ]);
  return { setlistSources, checklist, crew, crewReplies };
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
  const lookups = await Promise.allKeyed({
    venues: listVenues(db),
    cars: listCars(db),
    settings: getSettings(db),
    tours: listTours(db),
    songs: listSongs(db),
    setlist: getSetlist(db, gig.id),
    members: listMembers(db),
    discordAnswerReminder: getDiscordAnswerReminder(db),
    neighbours: getGigNeighbours(db, gig.id),
  });
  const { members, settings, discordAnswerReminder } = lookups;
  const related = await relatedData(db, gig, settings);
  return {
    view: "band" as const,
    gig,
    ...lookups,
    payers: withSoundEngineers(members, gig.tech.soundEngineers),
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
  return can(user.roles, "band")
    ? bandData(db, gigId, user.roles)
    : crewPage(db, { gigId, userId: user.id });
};

export const actions: Actions = {
  ...sectionActions,
  ...gigActions,
  basics: withRequestRefresh(sectionActions.basics),
  tech: withRequestRefresh(sectionActions.tech),
};
