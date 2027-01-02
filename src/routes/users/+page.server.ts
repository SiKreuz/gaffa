import { fail } from "@sveltejs/kit";
import type { RequestEvent } from "@sveltejs/kit";

import { withOpenRequestsRefresh } from "#lib/discord/server/requestActions.js";
import { failure, parseForm } from "#lib/forms.js";
import { userIdSchema } from "#lib/ids.js";
import { config } from "#lib/server/config.js";
import { getDb } from "#lib/server/context.js";
import { message, notFound, postedId, signedInUser } from "#lib/server/forms.js";
import {
  changeUser,
  deleteUser,
  removeCrewWithoutAccount,
} from "#lib/user/server/leaving.service.js";
import { mergeIntoAccount } from "#lib/user/server/merge.service.js";
import { listUsers, restoreUser, UserChangeRefusedError } from "#lib/user/server/user.service.js";
import { mergeInputSchema, userChangeInputSchema } from "#lib/user/user.schema.js";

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
    if (error_ instanceof UserChangeRefusedError) {
      return fail(400, failure(message(error_.reason)));
    }
    throw error_;
  }
  if (!found) {
    notFound("user");
  }
  return { success: true as const };
}

export const actions: Actions = {
  change: withOpenRequestsRefresh(async ({ request, locals }: RequestEvent) => {
    const result = parseForm(userChangeInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, failure(message("invalidChange")));
    }
    return refusable(() => changeUser(getDb(), signedInUser(locals).id, result.data));
  }),
  delete: withOpenRequestsRefresh(async ({ request, locals }: RequestEvent) => {
    const id = postedId(userIdSchema, await request.formData());
    return refusable(async () => {
      await deleteUser(getDb(), signedInUser(locals).id, id);
      return true;
    });
  }),
  merge: withOpenRequestsRefresh(async ({ request }: RequestEvent) => {
    const result = parseForm(mergeInputSchema, await request.formData());
    if (!result.success) {
      return fail(400, failure(message("invalidChange")));
    }
    if (!(await mergeIntoAccount(getDb(), result.data))) {
      return fail(400, failure(message("mergeRefused")));
    }
    return { success: true as const };
  }),
  removeWithoutAccount: withOpenRequestsRefresh(async ({ request }: RequestEvent) => {
    await removeCrewWithoutAccount(getDb(), postedId(userIdSchema, await request.formData()));
    return { success: true as const };
  }),
  restore: withOpenRequestsRefresh(async ({ request }: RequestEvent) => {
    const id = postedId(userIdSchema, await request.formData());
    if (!(await restoreUser(getDb(), id))) {
      notFound("user");
    }
    return { success: true as const };
  }),
};
