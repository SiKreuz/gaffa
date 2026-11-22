import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { getAct } from "#lib/act/server/act.service.js";
import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { deleteContact, getContact, updateContact } from "#lib/contact/server/contact.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

const owned = (params: { id: string; contactId: string }) => ({
  owner: { kind: "act", id: params.id } as const,
  id: params.contactId,
});

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const [act, contact] = await Promise.all([
    getAct(db, params.id),
    getContact(db, params.contactId),
  ]);
  if (act === undefined || contact?.actId !== act.id) {
    notFound("contact");
  }
  return { act: { id: act.id, name: act.name }, contact };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(contactInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result));
    }
    if (!(await updateContact(getDb(), owned(params), result.data))) {
      notFound("contact");
    }
    return { success: true };
  },
  delete: async ({ params }) => {
    await deleteContact(getDb(), owned(params));
    redirect(303, resolve("/acts/[id]", { id: params.id }));
  },
};
