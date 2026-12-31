import type { GigStatus } from "#lib/enums.js";
import type { GigId } from "#lib/ids.js";
import type { Tour } from "#lib/tour/tour.types.js";

import { plannedFeeCents, plannedResultCents, tourTravelCents, withoutTravel } from "./finance";
import type { LedgerEntry } from "./finance.types";
import type { TourEntry, YearBooks, YearGig, YearTour } from "./year.types";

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

type TourGroup = { tour: YearTour; stops: YearGig[]; own: TourEntry[] };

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

export function countsAsBooked({
  entries,
  settled,
}: Pick<YearGig, "entries" | "settled">): boolean {
  return settled || entries.length > 0;
}

function gigPart({ entries, expected, settled }: YearGig): Part {
  if (countsAsBooked({ entries, settled })) {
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

export function plannedTourTravelCents(tour: YearTour, stops: readonly YearGig[]): number | null {
  if (tour.travelBooked || tour.settled) {
    return null;
  }
  return tourTravelCents(
    stops.map((gig) => ({ confirmed: gig.status === "confirmed", expected: gig.expected })),
  );
}

function tourParts({ tour, stops, own }: TourGroup): Part[] {
  const travel = plannedTourTravelCents(tour, stops);
  return [
    ...stops.map((gig) => gigPart({ ...gig, expected: withoutTravel(gig.expected) })),
    ...(own.length > 0 ? [bookedPart(own)] : []),
    ...(travel === null ? [] : [{ income: 0, costs: travel, estimated: true, planned: true }]),
  ];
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

function tourGroups(gigs: readonly YearGig[], entries: readonly TourEntry[]): TourGroup[] {
  const tours = new Map<Tour["id"], YearTour>();
  for (const tour of [...gigs.map((gig) => gig.tour), ...entries.map((entry) => entry.tour)]) {
    if (tour) {
      tours.set(tour.id, tour);
    }
  }
  return [...tours.values()].map((tour) => ({
    tour,
    stops: gigs
      .filter((gig) => gig.tour?.id === tour.id)
      .toSorted((a, b) => a.date.localeCompare(b.date)),
    own: entries.filter((entry) => entry.tour.id === tour.id),
  }));
}

function tourRow(group: TourGroup): YearRow {
  const { tour, stops, own } = group;
  return {
    kind: "tour",
    tour,
    gigs: stops,
    date: firstDate(stops.length > 0 ? stops : own),
    ...figuresOf(tourParts(group)),
  };
}

function estimatedCents(parts: readonly Part[]): number {
  return parts.reduce((sum, part) => (part.estimated ? sum + part.income - part.costs : sum), 0);
}

export function yearOverview({ gigs, tourEntries, bandEntries }: YearBooks): YearOverview {
  const tours = tourGroups(gigs, tourEntries);
  const single: YearRow[] = gigs
    .filter((gig) => gig.tour === null)
    .map((gig) => ({ kind: "gig", gig, date: gig.date, ...figuresOf([gigPart(gig)]) }));
  const rows = [...tours.map((group) => tourRow(group)), ...single].toSorted((a, b) =>
    a.date.localeCompare(b.date),
  );
  const band = bookedPart(bandEntries);
  const counted = [
    ...gigs.filter((gig) => gig.tour === null).map((gig) => gigPart(gig)),
    ...tours.flatMap((group) => tourParts(group)),
  ];
  const all = [...counted, band];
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
    estimated: toEuros(estimatedCents(counted)),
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
