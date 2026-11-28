import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { newRequestInputSchema } from "#lib/booking/booking.schema.js";
import { createFestivalRequest } from "#lib/booking/server/festivalRequest.service.js";
import { createRequests } from "#lib/booking/server/newRequest.service.js";
import { todayIso } from "#lib/format.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, signedInUser } from "#lib/server/forms.js";
import { updateRoutes } from "#lib/travel/server/autoRoute.js";

const foreignContact = {
  venue: "contactNotAtVenue",
  act: "contactNotWithAct",
  festival: "contactNotAtFestival",
} as const;

export async function createAction({ request, locals }: RequestEvent) {
  const result = parseForm(newRequestInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result, "create"));
  }
  const requester = { userId: signedInUser(locals).id, today: todayIso() };
  const ids = await (result.data.to === "festival"
    ? createFestivalRequest(getDb(), result.data, requester)
    : createRequests(getDb(), result.data, requester));
  if (typeof ids === "string") {
    const venueField = result.data.to === "act" ? "dates" : "venueId";
    const refused = {
      pastDate: { dates: "pastDate" },
      unknownVenue: { [venueField]: "venueGone" },
      unknownAct: { actId: "actGone" },
      unknownFestival: { festivalId: "festivalGone" },
      festivalOver: { festivalId: "festivalOver" },
      foreignContact: { contactId: foreignContact[result.data.to] },
    } as const;
    return fail(400, invalid({ errors: refused[ids], values: {} }, "create"));
  }
  await updateRoutes(ids);
  const [first] = ids;
  if (ids.length === 1 && first !== undefined) {
    redirect(303, resolve("/gigs/[id]", { id: first }));
  }
  return { section: "create", success: true as const };
}
