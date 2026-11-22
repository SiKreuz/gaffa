import { fail } from "@sveltejs/kit";

import { failure } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message } from "#lib/server/forms.js";

import { routeToGig } from "./routing.service";

export async function routeAction({ params }: { params: { id: string } }) {
  const result = await routeToGig(getDb(), { ...config, fetch }, params.id);
  if (!result.ok) {
    return fail(400, failure(message(result.message), "travel"));
  }
  return { section: "travel", success: true as const };
}
