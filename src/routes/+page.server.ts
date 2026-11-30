import { resolve } from "$app/paths";
import { error, redirect } from "@sveltejs/kit";

import { todayIso } from "#lib/format.js";
import { calendarSearch, monthParam } from "#lib/gig/calendar.js";
import { parseGigListQuery } from "#lib/gig/listQuery.js";
import { listCrewGigs } from "#lib/gig/server/crewGig.service.js";
import { listGigs, listGigsWithTasks } from "#lib/gig/server/gigOverview.service.js";
import { getDb } from "#lib/server/context.js";
import { message } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { can } from "#lib/user/permissions.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url, locals }) => {
  if (url.searchParams.get("view") === "calendar") {
    const month = monthParam(url.searchParams.get("month"));
    redirect(301, `${resolve("/calendar")}${calendarSearch(month)}`);
  }
  const db = getDb();
  const settings = await getSettings(db);
  const today = todayIso();
  if (!locals.user) {
    error(401, message("notSignedIn"));
  }
  const query = parseGigListQuery(url.searchParams);
  if (!can(locals.user.roles, "band")) {
    return { gigs: [], due: null, query, crewGigs: await listCrewGigs(db, locals.user.id) };
  }
  if (!can(locals.user.roles, "edit")) {
    const gigs = await listGigs(db, settings, locals.user.id);
    return { gigs, due: null, query, crewGigs: null };
  }
  const { gigs, due } = await listGigsWithTasks(db, settings, locals.user.id, today);
  return { gigs, due, query, crewGigs: null };
};
