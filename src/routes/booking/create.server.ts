import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { newRequestInputSchema } from "#lib/booking/booking.schema.js";
import { createRequests } from "#lib/booking/server/newRequest.service.js";
import { todayIso } from "#lib/format.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, signedInUser } from "#lib/server/forms.js";

const refusals = {
  pastDate: { dates: "pastDate" },
  foreignContact: { contactId: "contactNotAtVenue" },
} as const;

export async function createAction({ request, locals }: RequestEvent) {
  const result = parseForm(newRequestInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result, "create"));
  }
  const requester = { userId: signedInUser(locals).id, today: todayIso() };
  const ids = await createRequests(getDb(), result.data, requester);
  if (typeof ids === "string") {
    return fail(400, invalid({ errors: refusals[ids], values: {} }, "create"));
  }
  const [first] = ids;
  if (ids.length === 1 && first !== undefined) {
    redirect(303, resolve("/gigs/[id]", { id: first }));
  }
  return { section: "create", success: true as const };
}
