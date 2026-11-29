import { describe, expect, test } from "vitest";

import { buildLedgerEntry, buildTourGigBooks } from "#lib/testing/financeFixtures.js";

import { tourComparison } from "./tourBooks";

const income = (amount: number) => ({
  direction: "income" as const,
  category: "fee" as const,
  amount,
});
const expense = (amount: number) => ({
  direction: "expense" as const,
  category: "travel" as const,
  amount,
});

const dresden = buildTourGigBooks({
  expected: { income: 600, travel: 100 },
  booked: [income(700), income(80), expense(160)],
});
const erfurt = buildTourGigBooks({
  expected: { income: 300, travel: 100 },
  booked: [income(150), expense(210)],
});
const jena = buildTourGigBooks({
  expected: { income: 520, travel: 70 },
  booked: [income(890), expense(180)],
});
const bus = buildLedgerEntry({ direction: "expense", category: "travel", amount: 270 });

describe("tourComparison", () => {
  test("sums each gig and the tour's own entries into one result", () => {
    const comparison = tourComparison({ gigs: [dresden, erfurt, jena], entries: [bus] });

    expect(comparison.totals).toStrictEqual({ income: 1820, costs: 820, result: 1000 });
    expect(comparison.expected).toBe(1150);
    expect(comparison.difference).toBe(-150);
  });

  test("shows a loss night as a negative row", () => {
    const comparison = tourComparison({ gigs: [dresden, erfurt, jena], entries: [bus] });

    expect(comparison.rows.map((row) => row.result)).toStrictEqual([620, -60, 710]);
    expect(comparison.rows[1]).toMatchObject({ income: 150, costs: 210, estimated: false });
  });

  test("sums odd cents without float drift", () => {
    const gig = buildTourGigBooks({
      expected: { income: 0.3, travel: 0.1 },
      booked: [income(0.1), income(0.2), expense(0.3)],
    });
    const tip = buildLedgerEntry({ direction: "income", category: "merch", amount: 0.7 });

    const comparison = tourComparison({ gigs: [gig], entries: [tip] });

    expect(comparison.totals).toStrictEqual({ income: 1, costs: 0.3, result: 0.7 });
    expect(comparison.difference).toBe(0.5);
  });

  test("shows the estimate of a gig without entries and names it", () => {
    const unbooked = buildTourGigBooks({ expected: { income: 520, travel: 70 }, booked: [] });

    const comparison = tourComparison({ gigs: [dresden, unbooked], entries: [] });

    expect(comparison.rows[1]).toStrictEqual({
      gig: unbooked,
      income: 520,
      costs: 70,
      result: 450,
      estimated: true,
    });
    expect(comparison.unbooked).toStrictEqual([unbooked]);
    expect(comparison.totals.result).toBe(620);
  });

  test("expects nothing from a gig that isn't confirmed, though its entries count", () => {
    const cancelled = buildTourGigBooks({
      confirmed: false,
      expected: { income: 400, travel: 50 },
      booked: [expense(30)],
    });

    const comparison = tourComparison({ gigs: [dresden, cancelled], entries: [] });

    expect(comparison.expected).toBe(500);
    expect(comparison.totals.result).toBe(590);
  });

  test("leaves the estimate of a gig without a deal open", () => {
    const open = buildTourGigBooks({ expected: { income: null, travel: 80 }, booked: [] });

    const comparison = tourComparison({ gigs: [dresden, open], entries: [] });

    expect(comparison.rows[1]).toMatchObject({ income: null, costs: 80, result: null });
    expect(comparison.expected).toBe(500);
  });

  test("has no expectation when no gig has a deal", () => {
    const open = buildTourGigBooks({ expected: { income: null, travel: null }, booked: [] });

    const comparison = tourComparison({ gigs: [open], entries: [bus] });

    expect(comparison.expected).toBeNull();
    expect(comparison.difference).toBeNull();
    expect(comparison.totals.result).toBe(-270);
  });
});
