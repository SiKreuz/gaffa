import {
  bookedTravel,
  confirmedPlanCents,
  entryTotals,
  plannedFeeCents,
  plannedResultCents,
  tourTravelCents,
  withoutTravel,
} from "./finance";
import type { TourBooks, TourGigBooks } from "./finance.types";

type TourRow = {
  gig: TourGigBooks;
  income: number | null;
  costs: number | null;
  result: number | null;
  estimated: boolean;
};

export type TourComparison = {
  rows: TourRow[];
  travel: { costs: number; result: number } | null;
  totals: { income: number; costs: number; result: number };
  expected: number | null;
  difference: number | null;
  unbooked: TourGigBooks[];
};

const toCents = (euros: number) => Math.round(euros * 100);

function plannedCosts({ support, rent }: TourGigBooks["expected"]): number | null {
  const costs = [support, rent].filter((cost) => cost !== null);
  return costs.length === 0 ? null : costs.reduce((sum, cost) => sum + toCents(cost), 0) / 100;
}

function rowOf(gig: TourGigBooks, settled: boolean): TourRow {
  if (settled || gig.booked.length > 0) {
    return { gig, ...entryTotals(gig.booked), estimated: false };
  }
  const expected = withoutTravel(gig.expected);
  const result = plannedResultCents(expected);
  const fee = plannedFeeCents(expected);
  return {
    gig,
    income: fee === null ? null : fee / 100,
    costs: plannedCosts(expected),
    result: result === null ? null : result / 100,
    estimated: true,
  };
}

function travelRow({
  gigs,
  entries,
}: Pick<TourBooks, "gigs" | "entries">): TourComparison["travel"] {
  if (bookedTravel([...gigs.flatMap((gig) => gig.booked), ...entries])) {
    return null;
  }
  const cents = tourTravelCents(gigs);
  return cents === null ? null : { costs: cents / 100, result: (0 - cents) / 100 };
}

export function tourComparison(
  { gigs, entries }: Pick<TourBooks, "gigs" | "entries">,
  settled = false,
): TourComparison {
  const totals = entryTotals([...gigs.flatMap((gig) => gig.booked), ...entries]);
  const expected = confirmedPlanCents(gigs);
  return {
    rows: gigs.map((gig) => rowOf(gig, settled)),
    travel: settled ? null : travelRow({ gigs, entries }),
    totals,
    expected: expected === null ? null : expected / 100,
    difference: expected === null ? null : (toCents(totals.result) - expected) / 100,
    unbooked: settled ? [] : gigs.filter((gig) => gig.booked.length === 0),
  };
}

export function tourOver({ gigs }: Pick<TourBooks, "gigs">, today: string): boolean {
  const played = gigs.filter((gig) => gig.confirmed);
  return played.length > 0 && played.every((gig) => gig.date < today);
}

export function tourSettleable(books: Pick<TourBooks, "gigs" | "entries">, today: string): boolean {
  const booked = books.entries.length > 0 || books.gigs.some((gig) => gig.booked.length > 0);
  return booked || tourOver(books, today);
}
