import { resolve } from "$app/paths";
import { error } from "@sveltejs/kit";

import { calendarGigs, calendarMonth } from "#lib/gig/calendar.js";
import { listCrewGigs } from "#lib/gig/server/crewGig.service.js";
import { listCrewOffers } from "#lib/gig/server/crewOffer.service.js";
import { listGigs } from "#lib/gig/server/gigOverview.service.js";
import type { UserId } from "#lib/ids.js";
import { listRehearsals } from "#lib/rehearsal/server/rehearsal.service.js";
import { currentDay, dayText } from "#lib/server/clock.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import type { Reader } from "#lib/server/db.js";
import { message, notFound } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { can } from "#lib/user/permissions.js";
import { getCalendarToken, rotateCalendarToken } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";

async function crewCalendarGigs(db: Reader, userId: UserId) {
  const [gigs, offers] = await Promise.all([listCrewGigs(db, userId), listCrewOffers(db, userId)]);
  return [
    ...gigs,
    ...offers.map((offer) => ({ ...offer, status: "pending" as const, tour: null })),
  ];
}

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!locals.user) {
    error(401, message("notSignedIn"));
  }
  const db = getDb();
  const today = dayText(currentDay());
  const band = can(locals.user.roles, "band");
  const gigs = band
    ? calendarGigs(await listGigs(db, await getSettings(db), locals.user.id))
    : await crewCalendarGigs(db, locals.user.id);
  const token = await getCalendarToken(db, locals.user.id);
  const here = new URL(url.pathname, config.origin);
  return {
    gigs,
    rehearsals: band ? await listRehearsals(db) : [],
    month: calendarMonth(url.searchParams.get("month"), today),
    today,
    feedUrl:
      token === undefined ? null : new URL(resolve("/calendar/[token].ics", { token }), here).href,
  };
};

export const actions: Actions = {
  token: async ({ locals }) => {
    if (!locals.user || !(await rotateCalendarToken(getDb(), locals.user.id))) {
      notFound("user");
    }
    return { success: true as const };
  },
};
