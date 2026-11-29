import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { contactIdSchema, gigIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId, routeId } from "#lib/server/forms.js";

import { linkContactInputSchema } from "../gig.schema";
import { linkContact, unlinkContact } from "./gigContact.service";

export async function linkContactAction({ params, request }: RequestEvent<{ id: string }>) {
  const result = parseForm(linkContactInputSchema, await request.formData());
  if (!result.success) {
    return fail(400, invalid(result, "contacts"));
  }
  if (!(await linkContact(getDb(), routeId(gigIdSchema, params.id, "gig"), result.data))) {
    notFound("gigOrContact");
  }
  return { section: "contacts", success: true as const };
}

export async function unlinkContactAction({ params, request }: RequestEvent<{ id: string }>) {
  const gigId = routeId(gigIdSchema, params.id, "gig");
  const contactId = postedId(contactIdSchema, await request.formData(), "contactId");
  await unlinkContact(getDb(), gigId, contactId);
  return { section: "contacts", success: true as const };
}
