import { estimate } from "#lib/deal/deal.js";
import type { GigDeal } from "#lib/deal/deal.types.js";
import type { GigStatus } from "#lib/labels.js";
import type { BacklineItem, GigTech } from "#lib/tech/tech.types.js";
import { effectiveTravelSettings, travelCost, tripOf } from "#lib/travel/travel.js";
import type { FuelPrices, TravelSettings } from "#lib/travel/travel.js";
import type { GigTravel } from "#lib/travel/travel.types.js";

import type { TimetableEntryInput } from "./gig.schema";
import type { GigBasics } from "./gig.types";

export const defaultTimetable: TimetableEntryInput[] = [
  { kind: "getin", start: "", end: "", label: "", fixed: true },
  { kind: "soundcheck", start: "", end: "", label: "", fixed: false },
  { kind: "doors", start: "", end: "", label: "", fixed: false },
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
    gig.basics.date < today && gig.deal.invoiceStatus === "open" && gig.deal.dealType !== "unpaid";
  return [
    gig.tech.backline.some((item) => item.provider === "unclear") && "Backline klären",
    !gig.tech.riderSent && "Tech Rider schicken",
    gig.venue === null && "Venue fehlt",
    invoiceDue && "Rechnung stellen",
  ].filter((item) => typeof item === "string");
}

type ListedGig = { date: string; status: GigStatus };

export function byStatus<T extends ListedGig>(gigs: readonly T[], status: GigStatus | null): T[] {
  return gigs.filter((gig) => status === null || gig.status === status);
}

export function gigOverview<T extends ListedGig>(
  gigs: readonly T[],
  status: GigStatus | null,
  today: string,
) {
  const visible = byStatus(gigs, status);
  const upcoming = visible.filter((gig) => gig.date >= today);
  return {
    upcoming,
    past: visible.filter((gig) => gig.date < today).toReversed(),
    next: upcoming.find((gig) => gig.status !== "cancelled"),
  };
}

type FiguresGig = { deal: GigDeal; travel: GigTravel; tourLeg: { returnsHome: boolean } | null };

export type GigFigures = {
  people: number;
  prices: FuelPrices;
  tripKm: number | null;
  cost: number | null;
  net: number | null;
  perPerson: number | null;
};

export function gigFigures(gig: FiguresGig, settings: TravelSettings): GigFigures {
  const { people, prices } = effectiveTravelSettings(gig.travel, settings);
  const trip = tripOf(gig.travel, gig.tourLeg);
  const tripKm =
    trip.distanceKm === null || trip.returnKm === null ? null : trip.distanceKm + trip.returnKm;
  const cost = travelCost(trip, gig.travel.cars, prices);
  const { net, perPerson } = estimate(gig.deal, cost, people);
  return { people, prices, tripKm, cost, net, perPerson };
}

type GroupedGig = {
  date: string;
  tour: { id: string; name: string } | null;
  tripKm: number | null;
};

export type TourRun<T extends GroupedGig> = { tour: T["tour"]; km: number | null; gigs: T[] };

function runsOf<T extends GroupedGig>(gigs: readonly T[]): TourRun<T>[] {
  const runs: TourRun<T>[] = [];
  for (const gig of gigs) {
    const last = runs.at(-1);
    if (last && gig.tour !== null && last.tour?.id === gig.tour.id) last.gigs.push(gig);
    else runs.push({ tour: gig.tour, km: null, gigs: [gig] });
  }
  return runs.map((run) => {
    const known = run.gigs.flatMap((gig) => (gig.tripKm === null ? [] : [gig.tripKm]));
    return { ...run, km: known.length > 0 ? known.reduce((sum, km) => sum + km, 0) : null };
  });
}

export function monthGroups<T extends GroupedGig>(gigs: readonly T[]) {
  return [...Map.groupBy(gigs, (gig) => gig.date.slice(0, 7))].map(([month, inMonth]) => ({
    month,
    runs: runsOf(inMonth),
  }));
}

export function statusCounts(gigs: readonly { status: GigStatus }[]): Record<GigStatus, number> {
  const count = (status: GigStatus) => gigs.filter((gig) => gig.status === status).length;
  return {
    inquiry: count("inquiry"),
    option: count("option"),
    confirmed: count("confirmed"),
    contracted: count("contracted"),
    played: count("played"),
    cancelled: count("cancelled"),
  };
}
