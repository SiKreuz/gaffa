import { error, fail } from "@sveltejs/kit";

import { failure, parseForm } from "#lib/forms.js";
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

async function refusable(change: () => Promise<boolean>) {
  let found: boolean;
  try {
    found = await change();
  } catch (error_) {
    if (error_ instanceof UserChangeRefusedError) return fail(400, failure(error_.message));
    throw error_;
  }
  if (!found) error(404, "Benutzer nicht gefunden");
  return { success: true as const };
}

export const actions: Actions = {
  change: async ({ request, locals }) => {
    const result = parseForm(userChangeInputSchema, await request.formData());
    if (!result.success) return fail(400, failure("Ungültige Änderung"));
    return refusable(() => changeUser(getDb(), locals.user?.id ?? "", result.data));
  },
  delete: async ({ request, locals }) => {
    const result = parseForm(userChangeInputSchema, await request.formData());
    if (!result.success) return fail(400, failure("Ungültige Änderung"));
    return refusable(async () => {
      await deleteUser(getDb(), locals.user?.id ?? "", result.data.id);
      return true;
    });
  },
};
