import { getGig } from "#lib/gig/server/gig.service.js";
import { getDb } from "#lib/server/context.js";
import { notFound } from "#lib/server/forms.js";
import { listMembers } from "#lib/user/server/user.service.js";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const gig = await getGig(db, params.id);
  if (gig === undefined) {
    notFound("gig");
  }
  return { gig, members: await listMembers(db) };
};
