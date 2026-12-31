import { describe, expect, test } from "vitest";

import { buildLedgerEntry } from "#lib/testing/financeFixtures.js";
import { fakeId } from "#lib/testing/ids.js";
import {
  buildYearBooks,
  buildYearTour,
  buildYearGig,
  exampleYear,
} from "#lib/testing/yearFixtures.js";

import { countsInYear, financeYears, yearOverview, yearSteps } from "./year";

const income = (amount: number) => buildLedgerEntry({ direction: "income", amount });
const expense = (amount: number) => buildLedgerEntry({ direction: "expense", amount });

describe("yearOverview", () => {
  test("sums the year's gigs, tours and band entries", () => {
    const overview = yearOverview(exampleYear());

    expect(overview.totals).toStrictEqual({ income: 3355, costs: 2191.6, result: 1163.4 });
    expect(overview.estimated).toBe(412);
  });

  test("makes one row per tour and per gig off a tour, ordered by date", () => {
    const overview = yearOverview(exampleYear());

    expect(overview.rows.map((row) => [row.kind, row.income, row.costs, row.result])).toStrictEqual(
      [
        ["tour", 1820, 820, 1000],
        ["gig", 1035, 198.7, 836.3],
        ["gig", 500, 88, 412],
      ],
    );
    expect(overview.rows.map((row) => row.estimate)).toStrictEqual(["none", "none", "full"]);
  });

  test("sums the band-level entries into their own block", () => {
    const overview = yearOverview(exampleYear());

    expect(overview.band).toMatchObject({ income: 0, costs: 1084.9, result: -1084.9 });
    expect(overview.band.entries).toHaveLength(3);
  });

  test("marks a tour with booked and unbooked gigs as partly estimated", () => {
    const tour = buildYearTour();
    const books = buildYearBooks({
      gigs: [
        buildYearGig({ tour, date: "2026-03-01", entries: [income(300)] }),
        buildYearGig({
          tour,
          date: "2026-03-02",
          expected: { income: 200, travel: 50, support: 20, rent: null },
        }),
      ],
    });

    const overview = yearOverview(books);

    expect(overview.rows).toMatchObject([
      { kind: "tour", income: 500, costs: 70, result: 430, estimate: "partly" },
    ]);
    expect(overview.estimated).toBe(130);
  });

  test("counts a settled gig without entries as nothing instead of its estimate", () => {
    const gig = buildYearGig({
      settled: true,
      expected: { income: 500, travel: 60, support: null, rent: null },
    });

    const overview = yearOverview(buildYearBooks({ gigs: [gig] }));

    expect(overview.rows).toMatchObject([{ income: 0, costs: 0, result: 0, estimate: "none" }]);
    expect(overview.totals).toStrictEqual({ income: 0, costs: 0, result: 0 });
    expect(overview.estimated).toBe(0);
  });

  test("counts a settled tour without entries as nothing, its travel included", () => {
    const tour = buildYearTour({ settled: true });
    const gig = buildYearGig({
      tour,
      settled: true,
      expected: { income: 500, travel: 60, support: null, rent: null },
    });

    const overview = yearOverview(buildYearBooks({ gigs: [gig] }));

    expect(overview.totals).toStrictEqual({ income: 0, costs: 0, result: 0 });
    expect(overview.estimated).toBe(0);
  });

  test("plans a tour's travel on the tour while none is booked", () => {
    const tour = buildYearTour();
    const books = buildYearBooks({
      gigs: [
        buildYearGig({
          tour,
          date: "2026-03-01",
          expected: { income: 300, travel: 90, support: null, rent: null },
          entries: [income(300)],
        }),
        buildYearGig({
          tour,
          date: "2026-03-02",
          expected: { income: 500, travel: 60, support: null, rent: null },
        }),
      ],
    });

    const overview = yearOverview(books);

    expect(overview.rows).toMatchObject([
      { kind: "tour", income: 800, costs: 150, result: 650, estimate: "partly" },
    ]);
    expect(overview.estimated).toBe(350);
    expect(overview.totals.result).toBe(650);
  });

  test("drops a tour's planned travel once travel is booked on it", () => {
    const tour = buildYearTour({ travelBooked: true });
    const fuel = buildLedgerEntry({ direction: "expense", category: "travel", amount: 100 });
    const books = buildYearBooks({
      gigs: [
        buildYearGig({
          tour,
          date: "2026-03-02",
          expected: { income: 500, travel: 60, support: null, rent: null },
        }),
      ],
      tourEntries: [{ ...fuel, tour, date: "2026-03-02" }],
    });

    const overview = yearOverview(books);

    expect(overview.rows).toMatchObject([{ kind: "tour", income: 500, costs: 100, result: 400 }]);
    expect(overview.estimated).toBe(500);
  });

  test("drops a tour's planned travel booked in another year", () => {
    const tour = buildYearTour({ travelBooked: true });
    const books = buildYearBooks({
      gigs: [
        buildYearGig({
          tour,
          date: "2027-01-02",
          expected: { income: 500, travel: 60, support: null, rent: null },
        }),
      ],
    });

    const overview = yearOverview(books);

    expect(overview.rows).toMatchObject([{ kind: "tour", income: 500, costs: 0, result: 500 }]);
    expect(overview.estimated).toBe(500);
  });

  test("shows a tour that only has tour entries in the year as its own row", () => {
    const tour = buildYearTour();
    const books = buildYearBooks({
      tourEntries: [{ ...expense(99.99), tour, date: "2026-12-30" }],
    });

    const overview = yearOverview(books);

    expect(overview.rows).toMatchObject([
      { kind: "tour", date: "2026-12-30", gigs: [], costs: 99.99, result: -99.99 },
    ]);
  });

  test("counts nothing for a gig whose estimate has no planned income", () => {
    const gig = buildYearGig({
      expected: { income: null, travel: 120, support: null, rent: null },
    });

    const overview = yearOverview(buildYearBooks({ gigs: [gig] }));

    expect(overview.rows).toMatchObject([
      { income: null, costs: null, result: null, estimate: "full" },
    ]);
    expect(overview.totals).toStrictEqual({ income: 0, costs: 0, result: 0 });
  });

  test("counts a planned loss as costs", () => {
    const gig = buildYearGig({
      expected: { income: -120.5, travel: 30, support: null, rent: null },
    });

    const overview = yearOverview(buildYearBooks({ gigs: [gig] }));

    expect(overview.totals).toStrictEqual({ income: 0, costs: 150.5, result: -150.5 });
  });

  test("counts a rented venue's door take as income and its rent as costs", () => {
    const gig = buildYearGig({
      expected: { income: -120.5, travel: 30, support: null, rent: 300 },
    });

    const overview = yearOverview(buildYearBooks({ gigs: [gig] }));

    expect(overview.totals).toStrictEqual({ income: 179.5, costs: 330, result: -150.5 });
  });

  test("sums odd cents without float drift", () => {
    const gig = buildYearGig({ entries: [income(0.1), income(0.2), expense(0.3)] });

    const overview = yearOverview(buildYearBooks({ gigs: [gig], bandEntries: [income(0.7)] }));

    expect(overview.totals).toStrictEqual({ income: 1, costs: 0.3, result: 0.7 });
  });

  test("shows zeros for an empty year", () => {
    const overview = yearOverview(buildYearBooks());

    expect(overview.rows).toStrictEqual([]);
    expect(overview.totals).toStrictEqual({ income: 0, costs: 0, result: 0 });
    expect(overview.estimated).toBe(0);
  });
});

describe("countsInYear", () => {
  test.for([
    ["confirmed", false, true],
    ["pending", false, false],
    ["requested", false, false],
    ["declined", false, false],
    ["cancelled", false, false],
    ["cancelled", true, true],
    ["pending", true, true],
  ] as const)("counts a %s gig with entries %s: %s", ([status, hasEntries, counts]) => {
    expect(countsInYear(status, hasEntries)).toBe(counts);
  });
});

describe("financeYears", () => {
  const gig = fakeId("gig");

  test("lists the years of counted gigs and of tour and band entries", () => {
    const years = financeYears(
      [
        { id: fakeId("gig"), date: "2024-05-01", status: "confirmed" },
        { id: fakeId("gig"), date: "2023-05-01", status: "requested" },
        { id: gig, date: "2022-05-01", status: "cancelled" },
      ],
      [
        { gigId: gig, date: "2022-06-01" },
        { gigId: null, date: "2025-01-05" },
        { gigId: null, date: "2024-03-01" },
      ],
    );

    expect(years).toStrictEqual([2022, 2024, 2025]);
  });

  test("assigns a gig entry to its gig's year, not to its own date", () => {
    const years = financeYears(
      [{ id: gig, date: "2025-12-31", status: "pending" }],
      [{ gigId: gig, date: "2026-01-10" }],
    );

    expect(years).toStrictEqual([2025]);
  });
});

describe("yearSteps", () => {
  test.for([
    [[2024, 2026], 2026, 2026, { previous: 2024, next: null }],
    [[2024, 2026], 2024, 2026, { previous: null, next: 2026 }],
    [[2024, 2026], 2025, 2026, { previous: 2024, next: 2026 }],
    [[], 2026, 2026, { previous: null, next: null }],
    [[2027], 2026, 2026, { previous: null, next: 2027 }],
    [[2023], 2019, 2026, { previous: null, next: 2023 }],
  ] as const)("steps from %o at %i (this year %i) to %o", ([years, year, thisYear, steps]) => {
    expect(yearSteps(years, year, thisYear)).toStrictEqual(steps);
  });
});
