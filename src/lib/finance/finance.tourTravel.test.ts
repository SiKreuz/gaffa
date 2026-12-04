import { describe, expect, test } from "vitest";

import { buildLedgerEntry } from "#lib/testing/financeFixtures.js";

import {
  bookedTravel,
  confirmedPlanCents,
  settlementPlan,
  tourDrafts,
  tourTravelCents,
  withoutTravel,
} from "./finance";

const plan = (income: number | null, travel: number | null, support: number | null = null) => ({
  income,
  travel,
  support,
  rent: null,
});

describe("withoutTravel", () => {
  test("drops the travel plan and keeps the rest", () => {
    expect(withoutTravel({ income: 800, travel: 142, support: 90, rent: 120 })).toStrictEqual({
      income: 800,
      travel: null,
      support: 90,
      rent: 120,
    });
  });
});

describe("settlementPlan", () => {
  const expected = plan(800, 142);

  test("leaves travel to the tour for a gig on a tour", () => {
    expect(settlementPlan(expected, true)).toStrictEqual(plan(800, null));
  });

  test("keeps travel for a gig on its own", () => {
    expect(settlementPlan(expected, false)).toStrictEqual(expected);
  });
});

describe("tourTravelCents", () => {
  test("sums the travel of the confirmed gigs in cents", () => {
    const gigs = [
      { confirmed: true, expected: plan(600, 100.1) },
      { confirmed: true, expected: plan(300, 0.2) },
      { confirmed: false, expected: plan(400, 50) },
    ];

    expect(tourTravelCents(gigs)).toBe(10_030);
  });

  test("skips a gig without a deal, like the planned result", () => {
    const gigs = [
      { confirmed: true, expected: plan(600, 100) },
      { confirmed: true, expected: plan(null, 80) },
    ];

    expect(tourTravelCents(gigs)).toBe(10_000);
  });

  test("is null when no confirmed gig has a known route", () => {
    const gigs = [
      { confirmed: true, expected: plan(600, null) },
      { confirmed: false, expected: plan(400, 50) },
    ];

    expect(tourTravelCents(gigs)).toBeNull();
  });

  test("adds up with the gigs' plans without travel to the tour's plan", () => {
    const gigs = [
      { confirmed: true, expected: plan(600, 100, 40) },
      { confirmed: true, expected: plan(300, 70.55) },
      { confirmed: false, expected: plan(400, 50) },
    ];
    const gigsWithoutTravel = gigs.map((gig) => ({
      ...gig,
      expected: withoutTravel(gig.expected),
    }));

    expect(confirmedPlanCents(gigsWithoutTravel)).toBe(86_000);
    expect(tourTravelCents(gigs)).toBe(17_055);
    expect(confirmedPlanCents(gigs)).toBe(68_945);
  });
});

describe("bookedTravel", () => {
  test.for([
    { categories: ["fee", "travel"], booked: true },
    { categories: ["fee", "catering"], booked: false },
    { categories: [], booked: false },
  ] as const)("is $booked for $categories", ({ categories, booked }) => {
    const entries = categories.map((category) => buildLedgerEntry({ category }));

    expect(bookedTravel(entries)).toBe(booked);
  });
});

describe("tourDrafts", () => {
  const date = "2026-12-02";

  test("offers the tour's planned travel as one expense", () => {
    expect(tourDrafts(230.73, date)).toStrictEqual([
      { direction: "expense", category: "travel", amount: 230.73, date, note: "" },
    ]);
  });

  test.for([null, 0])("offers nothing for a planned travel of %o", (travel) => {
    expect(tourDrafts(travel, date)).toStrictEqual([]);
  });
});
