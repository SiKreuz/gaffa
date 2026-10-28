import type { GigDeal } from "#lib/deal/deal.types.js";
import type { GigStatus } from "#lib/labels.js";
import type { BacklineItem, GigTech } from "#lib/tech/tech.types.js";

import type { TimetableEntryInput } from "./gig.schema";
import type { GigBasics } from "./gig.types";

export const defaultTimetable: TimetableEntryInput[] = [
  { kind: "getin", start: "", end: "", label: "", fixed: true },
  { kind: "soundcheck", start: "", end: "", label: "", fixed: false },
  { kind: "einlass", start: "", end: "", label: "", fixed: false },
  { kind: "show", start: "", end: "", label: "", fixed: false },
];

type OpenItemsGig = {
  basics: Pick<GigBasics, "date">;
  venue: object | null;
  tech: Pick<GigTech, "riderSent"> & { backline: Pick<BacklineItem, "provider">[] };
  deal: Pick<GigDeal, "invoiceStatus" | "dealType">;
};

export function openItems(gig: OpenItemsGig, today: string): string[] {
  const invoiceDue =
    gig.basics.date < today &&
    gig.deal.invoiceStatus === "offen" &&
    gig.deal.dealType !== "unbezahlt";
  return [
    gig.tech.backline.some((item) => item.provider === "unklar") && "Backline klären",
    !gig.tech.riderSent && "Tech Rider schicken",
    gig.venue === null && "Venue fehlt",
    invoiceDue && "Rechnung stellen",
  ].filter((item) => typeof item === "string");
}

type ListedGig = { date: string; status: GigStatus };

export function gigOverview<T extends ListedGig>(
  gigs: readonly T[],
  status: GigStatus | null,
  today: string,
) {
  const visible = gigs.filter((gig) => status === null || gig.status === status);
  const upcoming = visible.filter((gig) => gig.date >= today);
  return {
    upcoming,
    past: visible.filter((gig) => gig.date < today).toReversed(),
    next: upcoming.find((gig) => gig.status !== "abgesagt"),
  };
}
