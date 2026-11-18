import { getCrewGig } from "#lib/gig/server/crewGig.service.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { getSetlist } from "#lib/song/server/song.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const gig = await getCrewGig(db, params.id);
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig, setlist: await getSetlist(db, gig.id) };
};
