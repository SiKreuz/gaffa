import { error } from "@sveltejs/kit";

import { getGig } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";
import { getSetlist } from "#lib/song/server/song.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const gig = await getGig(db, params.id);
  if (gig === undefined) error(404, "Gig nicht gefunden");
  return { gig, setlist: await getSetlist(db, gig.id) };
};
