import type { GigStatus } from "#lib/enums.js";
import type { GigId } from "#lib/ids.js";
import type { Tour } from "#lib/tour/tour.types.js";

import { plannedFeeCents, plannedResultCents } from "./finance";
import type { LedgerEntry } from "./finance.types";
import type { TourEntry, YearBooks, YearGig } from "./year.types";

type Estimate = "none" | "partly" | "full";

type Figures = { income: number | null; costs: number | null; result: number | null };

type Totals = { income: number; costs: number; result: number };

type YearRow = ({ kind: "gig"; gig: YearGig } | { kind: "tour"; tour: Tour; gigs: YearGig[] }) &
  Figures & { date: string; estimate: Estimate };

export type YearOverview = {
  rows: YearRow[];
  band: Totals & { entries: LedgerEntry[] };
  totals: Totals;
  estimated: number;
};

type Part = { income: number; costs: number; estimated: boolean; planned: boolean };

const toCents = (euros: number) => Math.round(euros * 100);

const toEuros = (cents: number) => cents / 100;

export const yearOf = (isoDate: string) => Number(isoDate.slice(0, 4));

export function countsInYear(status: GigStatus, hasEntries: boolean): boolean {
  return hasEntries || status === "confirmed";
}

function bookedPart(entries: readonly Pick<LedgerEntry, "direction" | "amount">[]): Part {
  let income = 0;
  let costs = 0;
  for (const entry of entries) {
    if (entry.direction === "income") {
      income += toCents(entry.amount);
    } else {
      costs += toCents(entry.amount);
    }
  }
  return { income, costs, estimated: false, planned: true };
}

function gigPart({ entries, expected }: YearGig): Part {
  if (entries.length > 0) {
    return bookedPart(entries);
  }
  if (plannedResultCents(expected) === null) {
    return { income: 0, costs: 0, estimated: true, planned: false };
  }
  const fee = plannedFeeCents(expected) ?? 0;
  const costs = [expected.travel, expected.support, expected.rent];
  return {
    income: Math.max(fee, 0),
    costs: costs.reduce((sum: number, cost) => sum + toCents(cost ?? 0), Math.max(-fee, 0)),
    estimated: true,
    planned: true,
  };
}

function estimateOf(parts: readonly Part[]): Estimate {
  const estimated = parts.filter((part) => part.estimated).length;
  if (estimated === 0) {
    return "none";
  }
  return estimated === parts.length ? "full" : "partly";
}

function figuresOf(parts: readonly Part[]): Figures & { estimate: Estimate } {
  const income = parts.reduce((sum, part) => sum + part.income, 0);
  const costs = parts.reduce((sum, part) => sum + part.costs, 0);
  const estimate = estimateOf(parts);
  if (parts.length > 0 && parts.every((part) => !part.planned)) {
    return { income: null, costs: null, result: null, estimate };
  }
  return {
    income: toEuros(income),
    costs: toEuros(costs),
    result: toEuros(income - costs),
    estimate,
  };
}

const firstDate = (items: readonly { date: string }[]) =>
  items.map((item) => item.date).toSorted()[0] ?? "";

function tourRows(gigs: readonly YearGig[], entries: readonly TourEntry[]): YearRow[] {
  const tours = new Map<Tour["id"], Tour>();
  for (const tour of [...gigs.map((gig) => gig.tour), ...entries.map((entry) => entry.tour)]) {
    if (tour) {
      tours.set(tour.id, tour);
    }
  }
  return [...tours.values()].map((tour) => {
    const stops = gigs
      .filter((gig) => gig.tour?.id === tour.id)
      .toSorted((a, b) => a.date.localeCompare(b.date));
    const own = entries.filter((entry) => entry.tour.id === tour.id);
    const parts = [
      ...stops.map((gig) => gigPart(gig)),
      ...(own.length > 0 ? [bookedPart(own)] : []),
    ];
    return {
      kind: "tour",
      tour,
      gigs: stops,
      date: firstDate(stops.length > 0 ? stops : own),
      ...figuresOf(parts),
    };
  });
}

function estimatedCents(gigs: readonly YearGig[]): number {
  return gigs.reduce((sum, gig) => {
    const part = gigPart(gig);
    return part.estimated ? sum + part.income - part.costs : sum;
  }, 0);
}

export function yearOverview({ gigs, tourEntries, bandEntries }: YearBooks): YearOverview {
  const single: YearRow[] = gigs
    .filter((gig) => gig.tour === null)
    .map((gig) => ({ kind: "gig", gig, date: gig.date, ...figuresOf([gigPart(gig)]) }));
  const rows = [...tourRows(gigs, tourEntries), ...single].toSorted((a, b) =>
    a.date.localeCompare(b.date),
  );
  const band = bookedPart(bandEntries);
  const all = [...gigs.map((gig) => gigPart(gig)), bookedPart(tourEntries), band];
  const income = all.reduce((sum, part) => sum + part.income, 0);
  const costs = all.reduce((sum, part) => sum + part.costs, 0);
  return {
    rows,
    band: {
      entries: bandEntries.toSorted((a, b) => a.date.localeCompare(b.date)),
      income: toEuros(band.income),
      costs: toEuros(band.costs),
      result: toEuros(band.income - band.costs),
    },
    totals: { income: toEuros(income), costs: toEuros(costs), result: toEuros(income - costs) },
    estimated: toEuros(estimatedCents(gigs)),
  };
}

type DatedGig = { id: GigId; date: string; status: GigStatus };

type DatedEntry = { gigId: GigId | null; date: string };

export function financeYears(gigs: readonly DatedGig[], entries: readonly DatedEntry[]): number[] {
  const booked = new Set(entries.flatMap((entry) => (entry.gigId === null ? [] : [entry.gigId])));
  const dates = [
    ...gigs.filter((gig) => countsInYear(gig.status, booked.has(gig.id))).map((gig) => gig.date),
    ...entries.filter((entry) => entry.gigId === null).map((entry) => entry.date),
  ];
  return [...new Set(dates.map((date) => yearOf(date)))].toSorted((a, b) => a - b);
}

export function yearSteps(years: readonly number[], year: number, thisYear: number) {
  const known = [...new Set([...years, thisYear])].toSorted((a, b) => a - b);
  return {
    previous: known.findLast((candidate) => candidate < year) ?? null,
    next: known.find((candidate) => candidate > year) ?? null,
  };
}
