import { error } from "@sveltejs/kit";

import { toggleChecklistItemAction } from "#lib/checklist/server/toggleAction.js";
import { todayIso } from "#lib/format.js";
import { calendarMonth } from "#lib/gig/calendar.js";
import { parseGigListQuery } from "#lib/gig/listQuery.js";
import { listGigs, listGigsWithTasks } from "#lib/gig/server/gigOverview.service.js";
import { listRehearsals } from "#lib/rehearsal/server/rehearsal.service.js";
import { getDb } from "#lib/server/context.js";
import { message } from "#lib/server/forms.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { can } from "#lib/user/permissions.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url, locals }) => {
  const db = getDb();
  const settings = await getSettings(db);
  const today = todayIso();
  if (!locals.user) {
    error(401, message("notSignedIn"));
  }
  const query = parseGigListQuery(url.searchParams);
  const rehearsals = query.view === "calendar" ? await listRehearsals(db) : [];
  const view = { query, month: calendarMonth(query.month, today), rehearsals };
  if (!can(locals.user.role, "edit")) {
    return { gigs: await listGigs(db, settings, locals.user.id), due: null, ...view };
  }
  const { gigs, due } = await listGigsWithTasks(db, settings, locals.user.id, today);
  return { gigs, due, ...view };
};

export const actions: Actions = {
  toggleChecklistItem: toggleChecklistItemAction,
};
