import { statusFilter } from "#lib/gig/gig.schema.js";
import { listGigs } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => ({
  gigs: await listGigs(getDb()),
  filter: statusFilter(url.searchParams.get("status")),
});
