import type { GigStatus } from "#lib/enums.js";

import { statusFilter } from "./gig.schema";

export type GigListQuery = {
  status: GigStatus | null;
  past: boolean;
};

export function parseGigListQuery(params: URLSearchParams): GigListQuery {
  return {
    status: statusFilter(params.get("status")),
    past: params.has("past"),
  };
}

export function gigListSearch(query: GigListQuery): string {
  const params = new URLSearchParams();
  if (query.status) {
    params.set("status", query.status);
  }
  if (query.past) {
    params.set("past", "1");
  }
  return params.size > 0 ? `?${params}` : "";
}
