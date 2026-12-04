import { gigStatuses } from "#lib/enums.js";

import { gigOverview, statusCounts } from "./gig";
import type { GigSummary } from "./gig.types";
import type { GigListQuery } from "./listQuery";

type SearchedGig = Pick<GigSummary, "title" | "venue" | "tour">;

export type HighlightPart = { text: string; hit: boolean };

function needleOf(search: string): string {
  return search.trim().toLocaleLowerCase();
}

export function gigMatches(gig: SearchedGig, search: string): boolean {
  const needle = needleOf(search);
  const words = [gig.title, gig.venue?.name ?? "", gig.venue?.city ?? "", gig.tour?.name ?? ""];
  return words.some((word) => word.toLocaleLowerCase().includes(needle));
}

export function highlightParts(text: string, search: string): HighlightPart[] {
  const needle = needleOf(search);
  const lower = text.toLocaleLowerCase();
  if (needle === "" || lower.length !== text.length) {
    return [{ text, hit: false }];
  }
  const parts: HighlightPart[] = [];
  let from = 0;
  for (let at = lower.indexOf(needle); at !== -1; at = lower.indexOf(needle, from)) {
    if (at > from) {
      parts.push({ text: text.slice(from, at), hit: false });
    }
    parts.push({ text: text.slice(at, at + needle.length), hit: true });
    from = at + needle.length;
  }
  if (from < text.length) {
    parts.push({ text: text.slice(from), hit: false });
  }
  return parts;
}

export function gigListView(gigs: readonly GigSummary[], query: GigListQuery, today: string) {
  const searching = needleOf(query.q) !== "";
  const matched = gigs.filter((gig) => gigMatches(gig, query.q));
  const { upcoming, past, next } = gigOverview(matched, query.statuses, today);
  const everyStatus = gigOverview(matched, gigStatuses, today);
  const shown = query.past ? past : upcoming;
  const inTab = query.past ? everyStatus.past : everyStatus.upcoming;
  return {
    shown,
    next: query.past || searching ? undefined : next,
    tabs: { upcoming: upcoming.length, past: past.length },
    counts: statusCounts(inTab),
    years: [...new Set(past.map((gig) => gig.date.slice(0, 4)))],
    otherStatuses: searching ? inTab.length - shown.length : 0,
  };
}
