import { getDaySheetGig } from "#lib/gig/server/crewGig.service.js";
import { readableGig } from "#lib/gig/server/readableGig.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { getSetlist } from "#lib/song/server/song.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
  const db = getDb();
  const gig = await getDaySheetGig(db, await readableGig(event));
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig, setlist: await getSetlist(db, gig.id) };
};
