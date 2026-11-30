import { entryTotals, plannedFeeCents, plannedResultCents } from "./finance";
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
  totals: { income: number; costs: number; result: number };
  expected: number | null;
  difference: number | null;
  unbooked: TourGigBooks[];
};

const toCents = (euros: number) => Math.round(euros * 100);

const expectedCents = ({ expected }: TourGigBooks) => plannedResultCents(expected);

function plannedCosts({ travel, support, rent }: TourGigBooks["expected"]): number | null {
  const costs = [travel, support, rent].filter((cost) => cost !== null);
  return costs.length === 0 ? null : costs.reduce((sum, cost) => sum + toCents(cost), 0) / 100;
}

function rowOf(gig: TourGigBooks): TourRow {
  if (gig.booked.length > 0) {
    return { gig, ...entryTotals(gig.booked), estimated: false };
  }
  const result = expectedCents(gig);
  const fee = plannedFeeCents(gig.expected);
  return {
    gig,
    income: fee === null ? null : fee / 100,
    costs: plannedCosts(gig.expected),
    result: result === null ? null : result / 100,
    estimated: true,
  };
}

function expectedOf(gigs: readonly TourGigBooks[]): number | null {
  const known = gigs.flatMap((gig) => {
    const cents = expectedCents(gig);
    return cents === null || !gig.confirmed ? [] : [cents];
  });
  return known.length === 0 ? null : known.reduce((sum, cents) => sum + cents, 0);
}

export function tourComparison({
  gigs,
  entries,
}: Pick<TourBooks, "gigs" | "entries">): TourComparison {
  const totals = entryTotals([...gigs.flatMap((gig) => gig.booked), ...entries]);
  const expected = expectedOf(gigs);
  return {
    rows: gigs.map((gig) => rowOf(gig)),
    totals,
    expected: expected === null ? null : expected / 100,
    difference: expected === null ? null : (toCents(totals.result) - expected) / 100,
    unbooked: gigs.filter((gig) => gig.booked.length === 0),
  };
}
