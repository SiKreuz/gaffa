import { resolve } from "$app/paths";
import { error } from "@sveltejs/kit";

import { todayIso } from "#lib/format.js";
import { calendarMonth } from "#lib/gig/calendar.js";
import { byStatus } from "#lib/gig/gig.js";
import { listCrewGigs } from "#lib/gig/server/crewGig.service.js";
import { listGigs } from "#lib/gig/server/gigOverview.service.js";
import { listRehearsals } from "#lib/rehearsal/server/rehearsal.service.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { can } from "#lib/user/permissions.js";
import { getCalendarToken, rotateCalendarToken } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!locals.user) {
    error(401, message("notSignedIn"));
  }
  const db = getDb();
  const today = todayIso();
  const band = can(locals.user.role, "band");
  const gigs = band
    ? byStatus(await listGigs(db, await getSettings(db), locals.user.id), null)
    : await listCrewGigs(db, locals.user.id);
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
    if (!(await rotateCalendarToken(getDb(), locals.user?.id ?? ""))) {
      notFound("user");
    }
    return { success: true as const };
  },
};
