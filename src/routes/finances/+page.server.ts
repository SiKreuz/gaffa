import { z } from "zod";

import { financeViews } from "#lib/finance/finance.js";
import type { FinanceView } from "#lib/finance/finance.js";
import { listAllEntries, listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { postedEntryActions } from "#lib/finance/server/settlementActions.js";
import { listGigChoices } from "#lib/gig/server/gigChoice.service.js";
import { getDb } from "#lib/server/context.js";
import { signedInUser } from "#lib/server/forms.js";
import { listTourChoices } from "#lib/tour/server/tour.service.js";
import { can } from "#lib/user/permissions.js";
import { listPeople } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";

function viewOf(url: URL, band: boolean): FinanceView {
  const parsed = z.enum(financeViews).safeParse(url.searchParams.get("view"));
  return band && parsed.success ? parsed.data : "mine";
}

export const load: PageServerLoad = async ({ locals, url }) => {
  const user = signedInUser(locals);
  const db = getDb();
  const band = can(user.role, "band");
  const view = viewOf(url, band);
  const mixedBy = band ? undefined : user.id;
  const [entries, everyone, gigs, tours, people] = await Promise.all([
    listOwnEntries(db, user.id),
    view === "all" ? listAllEntries(db) : null,
    listGigChoices(db, mixedBy),
    listTourChoices(db, mixedBy),
    can(user.role, "edit") ? listPeople(db) : [],
  ]);
  return { view, entries, everyone, gigs, tours, people };
};

export const actions: Actions = postedEntryActions;
