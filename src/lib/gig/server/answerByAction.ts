import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";

import { answerByInputSchema } from "../gig.schema";
import { updateAnswerBy } from "./gig.service";

export async function answerByAction({ params, request }: RequestEvent<{ id: string }>) {
  const formData = await request.formData();
  const result = parseForm(answerByInputSchema, formData);
  if (!result.success) {
    return fail(400, invalid(result, "answerBy"));
  }
  const gigId = routeId(gigIdSchema, params.id, "gig");
  const outcome = await updateAnswerBy(getDb(), gigId, result.data.answerBy);
  if (outcome === "notFound") {
    notFound("gig");
  }
  if (outcome === "afterGig") {
    const values = { answerBy: result.data.answerBy ?? "" };
    return fail(400, invalid({ errors: { answerBy: "answerByAfterGig" }, values }, "answerBy"));
  }
  return { section: "answerBy", success: true as const };
}
