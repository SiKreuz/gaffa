import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { submitEntryAction } from "#lib/finance/server/settlementActions.js";
import { listGigChoices } from "#lib/gig/server/gigChoice.service.js";
import { getDb } from "#lib/server/context.js";
import { signedInUser } from "#lib/server/forms.js";
import { can } from "#lib/user/permissions.js";

import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
  const user = signedInUser(locals);
  const db = getDb();
  const [entries, gigs] = await Promise.all([
    listOwnEntries(db, user.id),
    listGigChoices(db, can(user.role, "band") ? undefined : user.id),
  ]);
  return { entries, gigs };
};

export const actions: Actions = { submit: submitEntryAction };
