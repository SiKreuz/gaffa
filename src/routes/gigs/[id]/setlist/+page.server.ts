import { getDaySheetGig } from "#lib/gig/server/crewGig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId } from "#lib/server/forms.js";
import { getSetlist } from "#lib/song/server/song.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const gig = await getDaySheetGig(db, routeId(gigIdSchema, params.id, "gig"));
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig, setlist: await getSetlist(db, gig.id) };
};
