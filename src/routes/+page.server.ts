import { listGigs } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ gigs: await listGigs(getDb()) });
