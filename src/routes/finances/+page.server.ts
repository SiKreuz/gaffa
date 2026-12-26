import { unpaidTotals } from "#lib/finance/invoice.js";
import { listUnpaidShares } from "#lib/finance/server/invoiceList.service.js";
import { listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { postedEntryActions } from "#lib/finance/server/settlementActions.js";
import { getYearView } from "#lib/finance/server/yearBooks.service.js";
import { financeView } from "#lib/finance/views.js";
import { yearOf } from "#lib/finance/year.js";
import { yearParamSchema } from "#lib/finance/year.schema.js";
import { listGigChoices, suggestedEntryScope } from "#lib/gig/server/gigChoice.service.js";
import { currentDay, dayText } from "#lib/server/clock.js";
import { getDb } from "#lib/server/context.js";
import { signedInUser } from "#lib/server/forms.js";
import { listTourChoices } from "#lib/tour/server/tour.service.js";
import { can } from "#lib/user/permissions.js";
import { listPeople } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";
import {
  invoiceActor,
  loadShares,
  uploadInvoiceAction,
  withdrawInvoiceAction,
} from "./shares.server";
import { loadTodo, setCheck } from "./todo.server";

function shownYear(url: URL, today: string): number {
  const parsed = yearParamSchema.safeParse(url.searchParams.get("year"));
  return parsed.success ? parsed.data : yearOf(today);
}

export const load: PageServerLoad = async ({ locals, url }) => {
  const user = signedInUser(locals);
  const db = getDb();
  const band = can(user.roles, "band");
  const finance = can(user.roles, "finance");
  const view = financeView(url.searchParams.get("view"), user.roles);
  const mixedBy = band ? undefined : user.id;
  const day = currentDay();
  const today = dayText(day);
  const settlements = view === "settlements";
  const { entries, year, unpaid, todo, shares, gigs, suggested, tours, people } =
    await Promise.allKeyed({
      entries: listOwnEntries(db, user.id),
      year: settlements ? getYearView(db, shownYear(url, today), day) : null,
      unpaid: settlements ? listUnpaidShares(db) : null,
      todo: finance ? loadTodo(db, url, view, day) : null,
      shares: view === "shares" ? loadShares(db, invoiceActor(locals)) : null,
      gigs: listGigChoices(db, mixedBy),
      suggested: suggestedEntryScope(db, day, mixedBy),
      tours: listTourChoices(db, mixedBy),
      people: finance ? listPeople(db) : [],
    });
  return {
    view,
    today,
    entries,
    year,
    openPayouts: unpaid === null ? null : unpaidTotals(unpaid),
    todo,
    shares,
    gigs,
    suggested,
    tours,
    people,
  };
};

export const actions: Actions = {
  ...postedEntryActions,
  setCheck,
  uploadInvoice: uploadInvoiceAction,
  withdrawInvoice: withdrawInvoiceAction,
};
