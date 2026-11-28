import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { actInputSchema } from "#lib/act/act.schema.js";
import { deleteAct, getAct, updateAct } from "#lib/act/server/act.service.js";
import { contactInputSchema } from "#lib/contact/contact.schema.js";
import { createContact } from "#lib/contact/server/contact.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const act = await getAct(getDb(), params.id);
  if (act === undefined) {
    notFound("act");
  }
  return { act };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
    const result = parseForm(actInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "act"));
    }
    const updated = await updateAct(getDb(), params.id, result.data);
    if (updated === "nameTaken") {
      return fail(400, invalid({ errors: { name: "actNameTaken" }, values: result.data }, "act"));
    }
    if (!updated) {
      notFound("act");
    }
    return { section: "act", success: true as const };
  },
  createContact: async ({ params, request }) => {
    const result = parseForm(contactInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "contacts"));
    }
    if ((await createContact(getDb(), result.data, { kind: "act", id: params.id })) === undefined) {
      notFound("act");
    }
    return { section: "contacts", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteAct(getDb(), params.id);
    redirect(303, resolve("/acts"));
  },
};
