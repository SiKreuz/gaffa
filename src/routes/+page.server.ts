import { statusFilter } from "#lib/gig/gig.schema.js";
import { listGigs } from "#lib/gig/server/gigOverview.service.js";
import { getDb } from "#lib/server/context.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const db = getDb();
  return {
    gigs: await listGigs(db, await getSettings(db)),
    filter: statusFilter(url.searchParams.get("status")),
  };
};
