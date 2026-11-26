import { fail } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound } from "#lib/server/forms.js";

import { lineupInputSchema } from "../gig.schema";
import { updateLineup } from "./lineup.service";

type LineupRequest = { params: { id: string }; request: Request };

export async function lineupAction({ params, request }: LineupRequest) {
  const result = parseForm(lineupInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result, "lineup"));
  }
  const saved = await updateLineup(getDb(), params.id, result.data.acts);
  if (saved === "unknownAct") {
    return fail(400, invalid({ errors: { acts: "actGone" }, values: {} }, "lineup"));
  }
  if (!saved) {
    notFound("gig");
  }
  return { section: "lineup", success: true as const };
}
