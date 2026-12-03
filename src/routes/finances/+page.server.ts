import { z } from "zod";

import type { Role } from "#lib/enums.js";
import { financeViews } from "#lib/finance/finance.js";
import type { FinanceView } from "#lib/finance/finance.js";
import { balances, openPayouts, paidSince } from "#lib/finance/payouts.js";
import { listAllEntries, listOwnEntries } from "#lib/finance/server/ledgerList.service.js";
import { listPayouts } from "#lib/finance/server/payout.service.js";
import { postedEntryActions } from "#lib/finance/server/settlementActions.js";
import { getYearView } from "#lib/finance/server/yearBooks.service.js";
import { yearOf } from "#lib/finance/year.js";
import { yearParamSchema } from "#lib/finance/year.schema.js";
import { todayIso } from "#lib/format.js";
import { listGigChoices, suggestedEntryScope } from "#lib/gig/server/gigChoice.service.js";
import { getDb } from "#lib/server/context.js";
import { signedInUser } from "#lib/server/forms.js";
import { listTourChoices } from "#lib/tour/server/tour.service.js";
import { can } from "#lib/user/permissions.js";
import { listPeople } from "#lib/user/server/user.service.js";

import type { Actions, PageServerLoad } from "./$types";
import { loadTodo, setCheck } from "./todo.server";

function viewOf(url: URL, roles: readonly Role[]): FinanceView {
  const parsed = z.enum(financeViews).safeParse(url.searchParams.get("view"));
  const finance = can(roles, "finance");
  if (!can(roles, "band")) {
    return "mine";
  }
  if (!parsed.success || (parsed.data === "todo" && !finance)) {
    return finance ? "todo" : "mine";
  }
  return parsed.data;
}

function shownYear(url: URL, today: string): number {
  const parsed = yearParamSchema.safeParse(url.searchParams.get("year"));
  return parsed.success ? parsed.data : yearOf(today);
}

export const load: PageServerLoad = async ({ locals, url }) => {
  const user = signedInUser(locals);
  const db = getDb();
  const band = can(user.roles, "band");
  const finance = can(user.roles, "finance");
  const view = viewOf(url, user.roles);
  const mixedBy = band ? undefined : user.id;
  const today = todayIso();
  const settlements = view === "settlements";
  const [entries, everyone, year, payouts, todo, gigs, suggested, tours, people] =
    await Promise.all([
      listOwnEntries(db, user.id),
      view === "all" ? listAllEntries(db) : null,
      settlements ? getYearView(db, shownYear(url, today), today) : null,
      settlements ? listPayouts(db, paidSince(new Date())) : null,
      finance ? loadTodo(db, url, view, today) : null,
      listGigChoices(db, mixedBy),
      suggestedEntryScope(db, today, mixedBy),
      listTourChoices(db, mixedBy),
      finance ? listPeople(db) : [],
    ]);
  const open = payouts === null ? null : openPayouts(balances(payouts.open));
  return {
    view,
    today,
    entries,
    everyone,
    year,
    openPayouts: open,
    todo,
    gigs,
    suggested,
    tours,
    people,
  };
};

export const actions: Actions = { ...postedEntryActions, setCheck };
