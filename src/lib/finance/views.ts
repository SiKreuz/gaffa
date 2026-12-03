import { z } from "zod";

import type { Role } from "#lib/enums.js";
import { can } from "#lib/user/permissions.js";

import { financeViews } from "./finance";
import type { FinanceView } from "./finance";

export function financeView(asked: string | null, roles: readonly Role[]): FinanceView {
  const parsed = z.enum(financeViews).safeParse(asked);
  const finance = can(roles, "finance");
  if (!parsed.success) {
    return finance ? "todo" : "mine";
  }
  const view = parsed.data;
  if ((view === "todo" && !finance) || (!can(roles, "band") && view !== "shares")) {
    return "mine";
  }
  return view;
}
