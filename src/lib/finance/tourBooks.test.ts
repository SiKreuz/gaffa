import { describe, expect, test } from "vitest";

import { buildLedgerEntry, buildTourGigBooks } from "#lib/testing/financeFixtures.js";

import { tourComparison, tourSettleable } from "./tourBooks";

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

const plan = (
  planned: number | null,
  travel: number | null,
  support: number | null = null,
  rent: number | null = null,
) => ({ income: planned, travel, support, rent });

const dresden = buildTourGigBooks({
  expected: plan(600, 100),
  booked: [income(700), income(80), expense(160)],
});
const erfurt = buildTourGigBooks({
  expected: plan(300, 100),
  booked: [income(150), expense(210)],
});
const jena = buildTourGigBooks({
  expected: plan(520, 70),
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
      expected: plan(0.3, 0.1),
      booked: [income(0.1), income(0.2), expense(0.3)],
    });
    const tip = buildLedgerEntry({ direction: "income", category: "merch", amount: 0.7 });

    const comparison = tourComparison({ gigs: [gig], entries: [tip] });

    expect(comparison.totals).toStrictEqual({ income: 1, costs: 0.3, result: 0.7 });
    expect(comparison.difference).toBe(0.5);
  });

  test("shows the estimate of a gig without entries, without its travel, and names it", () => {
    const unbooked = buildTourGigBooks({ expected: plan(520, 70), booked: [] });

    const comparison = tourComparison({ gigs: [dresden, unbooked], entries: [] });

    expect(comparison.rows[1]).toStrictEqual({
      gig: unbooked,
      income: 520,
      costs: null,
      result: 520,
      estimated: true,
    });
    expect(comparison.unbooked).toStrictEqual([unbooked]);
    expect(comparison.totals.result).toBe(620);
  });

  test("expects nothing from a gig that isn't confirmed, though its entries count", () => {
    const cancelled = buildTourGigBooks({
      confirmed: false,
      expected: plan(400, 50),
      booked: [expense(30)],
    });

    const comparison = tourComparison({ gigs: [dresden, cancelled], entries: [] });

    expect(comparison.expected).toBe(500);
    expect(comparison.totals.result).toBe(590);
  });

  test("leaves the estimate of a gig without a deal open", () => {
    const open = buildTourGigBooks({ expected: plan(null, 80), booked: [] });

    const comparison = tourComparison({ gigs: [dresden, open], entries: [] });

    expect(comparison.rows[1]).toMatchObject({ income: null, costs: null, result: null });
    expect(comparison.expected).toBe(500);
  });

  test("plans the support fees as costs of the tour", () => {
    const supported = buildTourGigBooks({ expected: plan(520, 70, 150.05), booked: [] });

    const comparison = tourComparison({ gigs: [dresden, supported], entries: [] });

    expect(comparison.rows[1]).toMatchObject({ income: 520, costs: 150.05, result: 369.95 });
    expect(comparison.expected).toBe(799.95);
  });

  test("plans a rented venue's rent as costs and its door take as income", () => {
    const rented = buildTourGigBooks({ expected: plan(650, 70, null, 300), booked: [] });

    const comparison = tourComparison({ gigs: [rented], entries: [] });

    expect(comparison.rows[0]).toMatchObject({ income: 950, costs: 300, result: 650 });
  });

  test("costs a gig with support fees but no route by its fees alone", () => {
    const supported = buildTourGigBooks({ expected: plan(300, null, 100), booked: [] });

    const comparison = tourComparison({ gigs: [supported], entries: [] });

    expect(comparison.rows[0]).toMatchObject({ costs: 100, result: 200 });
  });

  test("has no expectation when no gig has a deal", () => {
    const open = buildTourGigBooks({ expected: plan(null, null), booked: [] });

    const comparison = tourComparison({ gigs: [open], entries: [bus] });

    expect(comparison.expected).toBeNull();
    expect(comparison.difference).toBeNull();
    expect(comparison.totals.result).toBe(-270);
  });
});

describe("tourComparison's travel estimate", () => {
  const played = buildTourGigBooks({ expected: plan(600, 100), booked: [income(700)] });
  const open = buildTourGigBooks({ expected: plan(300, 130.73), booked: [] });
  const cancelled = buildTourGigBooks({ confirmed: false, expected: plan(400, 50), booked: [] });
  const parking = buildLedgerEntry({ direction: "expense", category: "other", amount: 13 });

  test("plans the confirmed gigs' travel on the tour while no travel is booked", () => {
    const comparison = tourComparison({ gigs: [played, open, cancelled], entries: [parking] });

    expect(comparison.travel).toStrictEqual({ costs: 230.73, result: -230.73 });
    expect(comparison.expected).toBe(669.27);
  });

  test("drops the estimate once travel is booked on the tour", () => {
    const comparison = tourComparison({ gigs: [played, open], entries: [bus] });

    expect(comparison.travel).toBeNull();
  });

  test("drops the estimate once travel is booked on one of its gigs", () => {
    const fuelled = buildTourGigBooks({ expected: plan(600, 100), booked: [expense(45)] });

    const comparison = tourComparison({ gigs: [fuelled, open], entries: [] });

    expect(comparison.travel).toBeNull();
  });

  test("has no estimate without a known route", () => {
    const unrouted = buildTourGigBooks({ expected: plan(600, null), booked: [] });

    const comparison = tourComparison({ gigs: [unrouted], entries: [] });

    expect(comparison.travel).toBeNull();
  });
});

describe("tourComparison of a settled tour", () => {
  test("estimates nothing for a gig or travel without entries", () => {
    const gigs = [{ ...jena, booked: [] }];

    const comparison = tourComparison({ gigs, entries: [] }, true);

    expect(comparison.rows).toMatchObject([{ income: 0, costs: 0, result: 0, estimated: false }]);
    expect(comparison.travel).toBeNull();
    expect(comparison.unbooked).toStrictEqual([]);
    expect(comparison.expected).toBe(450);
  });
});

const stop = (date: string, confirmed = true) => buildTourGigBooks({ date, confirmed, booked: [] });

describe("tourSettleable", () => {
  const today = "2026-10-05";

  test.for([
    { name: "its last gig is over", gigs: [stop("2026-10-02"), stop("2026-10-04")], ready: true },
    { name: "its last gig is today", gigs: [stop("2026-10-02"), stop(today)], ready: false },
    {
      name: "only an unconfirmed gig is ahead",
      gigs: [stop("2026-10-02"), stop("2026-10-09", false)],
      ready: true,
    },
    { name: "no gig is confirmed", gigs: [stop("2026-10-02", false)], ready: false },
    { name: "it has no gigs", gigs: [], ready: false },
  ])("says $ready without entries when $name", ({ gigs, ready }) => {
    const result = tourSettleable({ gigs, entries: [] }, today);

    expect(result).toBe(ready);
  });

  test("is true ahead of the last gig once something is booked", () => {
    const ahead = stop("2026-10-09");

    expect(tourSettleable({ gigs: [ahead], entries: [bus] }, today)).toBe(true);
    expect(
      tourSettleable({ gigs: [{ ...ahead, booked: [income(100)] }], entries: [] }, today),
    ).toBe(true);
  });
});
