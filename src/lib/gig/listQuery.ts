import type { GigStatus } from "#lib/enums.js";

import { monthParam } from "./calendar";
import { gigView, statusFilter } from "./gig.schema";
import type { GigView } from "./gig.schema";

export type GigListQuery = {
  status: GigStatus | null;
  view: GigView;
  month: string | null;
  past: boolean;
};

export function parseGigListQuery(params: URLSearchParams): GigListQuery {
  return {
    status: statusFilter(params.get("status")),
    view: gigView(params.get("view")),
    month: monthParam(params.get("month")),
    past: params.has("past"),
  };
}

export function gigListSearch(query: GigListQuery): string {
  const params = new URLSearchParams();
  if (query.status) {
    params.set("status", query.status);
  }
  if (query.view === "calendar") {
    params.set("view", "calendar");
    if (query.month !== null) {
      params.set("month", query.month);
    }
  } else if (query.past) {
    params.set("past", "1");
  }
  return params.size > 0 ? `?${params}` : "";
}
