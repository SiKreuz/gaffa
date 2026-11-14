import { fail } from "@sveltejs/kit";

import { todayIso } from "#lib/format.js";
import { parseForm } from "#lib/forms.js";
import {
  rehearsalInputSchema,
  rehearsalSeriesInputSchema,
} from "#lib/rehearsal/rehearsal.schema.js";
import {
  cancelRehearsal,
  createRehearsal,
  createRehearsalSeries,
  deleteRehearsal,
  listRehearsals,
  reinstateRehearsal,
  updateRehearsal,
} from "#lib/rehearsal/server/rehearsal.service.js";
import { getDb } from "#lib/server/context.js";
import { invalid, notFound, postedId } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  rehearsals: await listRehearsals(getDb()),
  today: todayIso(),
});

export const actions: Actions = {
  create: async ({ request }) => {
    const result = parseForm(rehearsalInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "new"));
    }
    await createRehearsal(getDb(), result.data);
    return { section: "new", success: true as const };
  },
  createSeries: async ({ request }) => {
    const result = parseForm(rehearsalSeriesInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "new"));
    }
    await createRehearsalSeries(getDb(), result.data);
    return { section: "new", success: true as const };
  },
  update: async ({ request }) => {
    const formData = await request.formData();
    const id = postedId(formData);
    const result = parseForm(rehearsalInputSchema, formData);
    if (!result.success) {
      return fail(400, invalid(result, id));
    }
    if (!(await updateRehearsal(getDb(), id, result.data))) {
      notFound("rehearsal");
    }
    return { section: id, success: true as const };
  },
  cancel: async ({ request }) => {
    const id = postedId(await request.formData());
    if (!(await cancelRehearsal(getDb(), id))) {
      notFound("rehearsal");
    }
    return { section: id, success: true as const };
  },
  reinstate: async ({ request }) => {
    const id = postedId(await request.formData());
    if (!(await reinstateRehearsal(getDb(), id))) {
      notFound("rehearsal");
    }
    return { section: id, success: true as const };
  },
  delete: async ({ request }) => {
    await deleteRehearsal(getDb(), postedId(await request.formData()));
    return { section: "delete", success: true as const };
  },
};
