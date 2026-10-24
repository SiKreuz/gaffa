import { getDb } from "#lib/server/context.js";
import { listGigs } from "#lib/server/services/gigs.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({ gigs: await listGigs(getDb()) });
