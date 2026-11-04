import { getGig } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const gig = await getGig(getDb(), params.id);
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig };
};
