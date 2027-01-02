import { gigIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { notFound, routeId, signedInUser } from "#lib/server/forms.js";
import { can } from "#lib/user/permissions.js";

import { crewView } from "./crewOffer.service";

type GigEvent = { params: { id: string }; locals: App.Locals };

export async function readableGig({ params, locals }: GigEvent): Promise<GigId> {
  const user = signedInUser(locals);
  const gigId = routeId(gigIdSchema, params.id, "gig");
  const band = can(user.roles, "band");
  if (!band && (await crewView(getDb(), { gigId, userId: user.id })) !== "full") {
    notFound("gig");
  }
  return gigId;
}
