import { fail } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
import { gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, message, notFound, routeId } from "#lib/server/forms.js";

import { gigBasicsInputSchema } from "../gig.schema";
import { updateBasics } from "./gig.service";

type BasicsRequest = { params: { id: string }; request: Request };

export async function basicsAction({ params, request }: BasicsRequest) {
  const result = parseForm(gigBasicsInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result, "basics"));
  }
  const outcome = await updateBasics(getDb(), routeId(gigIdSchema, params.id, "gig"), result.data);
  if (outcome === "notFound") {
    notFound("gig");
  }
  if (outcome === "booksLocked" || outcome === "dayNotOpenable") {
    return fail(400, failure(message(outcome), "basics"));
  }
  return { section: "basics", success: true as const };
}
