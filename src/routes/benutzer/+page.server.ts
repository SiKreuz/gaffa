import { fail } from "@sveltejs/kit";

import { parseForm } from "#lib/forms.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import {
  changeUser,
  deleteUser,
  listUsers,
  UserChangeRefusedError,
} from "#lib/user/server/user.service.js";
import { userChangeInputSchema } from "#lib/user/user.schema.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
  users: await listUsers(getDb()),
  identityProvider: config.oidcIssuer,
});

async function refusable(fn: () => Promise<void>) {
  try {
    await fn();
    return { success: true as const };
  } catch (error) {
    if (error instanceof UserChangeRefusedError) return fail(400, { message: error.message });
    throw error;
  }
}

export const actions: Actions = {
  change: async ({ request, locals }) => {
    const result = parseForm(userChangeInputSchema, await request.formData());
    if (!result.success) return fail(400, { message: "Ungültige Änderung" });
    return refusable(() => changeUser(getDb(), locals.user?.id ?? "", result.data));
  },
  delete: async ({ request, locals }) => {
    const result = parseForm(userChangeInputSchema, await request.formData());
    if (!result.success) return fail(400, { message: "Ungültige Änderung" });
    return refusable(() => deleteUser(getDb(), locals.user?.id ?? "", result.data.id));
  },
};
