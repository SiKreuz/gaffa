import { todayIso } from "#lib/format.js";
import { calendarMonth } from "#lib/gig/calendar.js";
import { gigView, statusFilter } from "#lib/gig/gig.schema.js";
import { listGigs } from "#lib/gig/server/gigOverview.service.js";
import { getDb } from "#lib/server/context.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const db = getDb();
  return {
    gigs: await listGigs(db, await getSettings(db)),
    filter: statusFilter(url.searchParams.get("status")),
    view: gigView(url.searchParams.get("view")),
    month: calendarMonth(url.searchParams.get("month"), todayIso()),
  };
};
