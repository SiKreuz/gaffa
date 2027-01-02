import { getDaySheetGig } from "#lib/gig/server/crewGig.service.js";
import { readableGig } from "#lib/gig/server/readableGig.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { withSoundEngineers } from "#lib/tech/tech.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
  const db = getDb();
  const gig = await getDaySheetGig(db, await readableGig(event));
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig, members: withSoundEngineers(await listMembers(db), gig.tech.soundEngineers) };
};
