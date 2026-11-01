import { error, fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { invalid, parseForm, postedId } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";

import { linkContactInputSchema } from "../gig.schema";
import { linkContact, unlinkContact } from "./gigContact.service";

export async function linkContactAction({ params, request }: RequestEvent<{ id: string }>) {
  const result = parseForm(linkContactInputSchema, await request.formData());
  if (!result.success) return fail(400, invalid(result, "contacts"));
  if (!(await linkContact(getDb(), params.id, result.data))) {
    error(404, "Gig oder Kontakt nicht gefunden");
  }
  return { section: "contacts", success: true as const };
}

export async function unlinkContactAction({ params, request }: RequestEvent<{ id: string }>) {
  const contactId = postedId(await request.formData(), "contactId");
  await unlinkContact(getDb(), params.id, contactId);
  return { section: "contacts", success: true as const };
}
