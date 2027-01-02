import { getDaySheetGig } from "#lib/gig/server/crewGig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId } from "#lib/server/forms.js";
import { withSoundEngineers } from "#lib/tech/tech.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const gig = await getDaySheetGig(db, routeId(gigIdSchema, params.id, "gig"));
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig, members: withSoundEngineers(await listMembers(db), gig.tech.soundEngineers) };
};
