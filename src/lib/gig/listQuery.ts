import { gigStatuses } from "#lib/enums.js";
import type { GigStatus } from "#lib/enums.js";

import { statusFilter } from "./gig.schema";

export type GigListQuery = {
  statuses: GigStatus[];
  past: boolean;
  q: string;
};

const defaultStatuses: GigStatus[] = ["confirmed"];

function inOrder(statuses: readonly GigStatus[]): GigStatus[] {
  const chosen = gigStatuses.filter((status) => statuses.includes(status));
  return chosen.length > 0 ? chosen : [...defaultStatuses];
}

function isDefault(statuses: readonly GigStatus[]): boolean {
  return statuses.length === 1 && statuses[0] === defaultStatuses[0];
}

export function parseGigListQuery(params: URLSearchParams): GigListQuery {
  const named = (params.get("status") ?? "").split(",").map((name) => statusFilter(name));
  return {
    statuses: inOrder(named.filter((status) => status !== null)),
    past: params.has("past"),
    q: params.get("q") ?? "",
  };
}

export function gigListSearch(query: GigListQuery): string {
  const params = new URLSearchParams();
  const statuses = inOrder(query.statuses);
  if (!isDefault(statuses)) {
    params.set("status", statuses.join(","));
  }
  if (query.past) {
    params.set("past", "1");
  }
  if (query.q.trim() !== "") {
    params.set("q", query.q);
  }
  return params.size > 0 ? `?${params}` : "";
}

export function allStatuses(statuses: readonly GigStatus[]): boolean {
  return gigStatuses.every((status) => statuses.includes(status));
}

export function toggleStatus(
  statuses: readonly GigStatus[],
  toggled: GigStatus | "all",
): GigStatus[] {
  if (toggled === "all") {
    return allStatuses(statuses) ? [...defaultStatuses] : [...gigStatuses];
  }
  return inOrder(
    statuses.includes(toggled)
      ? statuses.filter((status) => status !== toggled)
      : [...statuses, toggled],
  );
}

export function scrollAfterSwitch({
  previous,
  listStart,
  tabChanged,
}: {
  previous: number;
  listStart: number;
  tabChanged: boolean;
}): number {
  return tabChanged ? Math.min(previous, listStart) : previous;
}
