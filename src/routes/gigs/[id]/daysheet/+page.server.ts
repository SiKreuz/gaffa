import { error } from "@sveltejs/kit";

import { getGig } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const gig = await getGig(getDb(), params.id);
  if (gig === undefined) error(404, "Gig nicht gefunden");
  return { gig };
};
