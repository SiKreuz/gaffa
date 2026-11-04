import { fail } from "@sveltejs/kit";

import { checklistTemplateInputSchema } from "#lib/checklist/checklist.schema.js";
import {
  listChecklistTemplate,
  updateChecklistTemplate,
} from "#lib/checklist/server/checklist.service.js";
import { parseForm } from "#lib/forms.js";
import { getDb } from "#lib/server/context.js";
import { invalid } from "#lib/server/forms.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  template: await listChecklistTemplate(getDb()),
});

export const actions: Actions = {
  checklist: async ({ request }) => {
    const result = parseForm(checklistTemplateInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, invalid(result, "checklist"));
    }
    await updateChecklistTemplate(getDb(), result.data);
    return { section: "checklist", success: true as const };
  },
};
