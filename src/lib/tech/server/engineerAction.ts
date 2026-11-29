import { fail } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";
import { crewInputSchema } from "#lib/user/user.schema.js";

import { createEngineer } from "./engineer.service";

type EngineerRequest = { params: { id: string }; request: Request };

export async function createEngineerAction({ params, request }: EngineerRequest) {
  const result = parseForm(crewInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result));
  }
  const id = await createEngineer(getDb(), routeId(gigIdSchema, params.id, "gig"), result.data);
  if (id === undefined) {
    notFound("gig");
  }
  return { created: { id, name: result.data.name, city: "" } };
}
