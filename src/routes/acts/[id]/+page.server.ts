import { resolve } from "$app/paths";
import { fail, redirect } from "@sveltejs/kit";

import { actInputSchema } from "#lib/act/act.schema.js";
import { deleteAct, getAct, updateAct } from "#lib/act/server/act.service.js";
import { listAllContacts } from "#lib/contact/server/contact.service.js";
import { contactActions } from "#lib/contact/server/contactActions.js";
import { parseForm } from "#lib/forms.js";
import { actIdSchema } from "#lib/ids.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, routeId } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

const actId = (id: string) => routeId(actIdSchema, id, "act");

export const load: PageServerLoad = async ({ params }) => {
  const db = getDb();
  const act = await getAct(db, actId(params.id));
  if (act === undefined) {
    notFound("act");
  }
  return { act, contactChoices: await listAllContacts(db) };
};

export const actions: Actions = {
  ...contactActions("act"),
  update: async ({ params, request }) => {
    const result = parseForm(actInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "act"));
    }
    const updated = await updateAct(getDb(), actId(params.id), result.data);
    if (updated === "nameTaken") {
      return fail(400, invalid({ errors: { name: "actNameTaken" }, values: result.data }, "act"));
    }
    if (!updated) {
      notFound("act");
    }
    return { section: "act", success: true as const };
  },
  delete: async ({ params }) => {
    await deleteAct(getDb(), actId(params.id));
    redirect(303, resolve("/acts"));
  },
};
