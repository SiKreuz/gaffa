import { getCrewGig } from "#lib/gig/server/crewGig.service.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { withSoundEngineer } from "#lib/tech/tech.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const gig = await getCrewGig(db, params.id);
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig, members: withSoundEngineer(await listMembers(db), gig.tech.soundEngineer) };
};
