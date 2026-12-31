import { assert, describe, expect, test } from "vitest";

import { buildLedgerEntry, buildPerson } from "#lib/testing/financeFixtures.js";
import {
  buildTourEntry,
  buildYearBooks,
  buildYearGig,
  buildYearTour,
} from "#lib/testing/yearFixtures.js";

import type { LedgerEntry } from "./finance.types";
import { settlementGroups, settlementOverview } from "./settlements";
import type { SettlementGroup, SettlementOverview } from "./settlements";

const today = "2026-11-30";

const income = (amount: number) => buildLedgerEntry({ direction: "income", amount });
const expense = (amount: number) => buildLedgerEntry({ direction: "expense", amount });
const plan = (fee: number) => ({ income: fee, travel: null, support: null, rent: null });
const dated = (date: string, settled = false) => buildYearGig({ date, settled });
const dates = (rows: readonly { date: string }[]) => rows.map((row) => row.date);

function groupOf({ groups }: SettlementOverview, id: string): SettlementGroup | undefined {
  return settlementGroups.find((group) =>
    groups[group].some((row) => (row.kind === "gig" ? row.gig.id : row.tour.id) === id),
  );
}

describe("settlementOverview", () => {
  test.for([
    { name: "a played gig", date: "2026-11-29", lastDay: "2026-11-29", group: "toSettle" },
    { name: "a gig on today", date: "2026-11-30", lastDay: "2026-11-30", group: "upcoming" },
    { name: "a gig ahead", date: "2026-12-01", lastDay: "2026-12-01", group: "upcoming" },
    { name: "a running festival", date: "2026-11-28", lastDay: "2026-12-01", group: "upcoming" },
  ] as const)("puts $name into $group", ({ date, lastDay, group }) => {
    const gig = buildYearGig({ date, lastDay });

    const overview = settlementOverview(buildYearBooks({ gigs: [gig] }), today);

    expect(groupOf(overview, gig.id)).toBe(group);
  });

  test("puts a settled gig among the settled ones", () => {
    const gig = buildYearGig({ date: "2026-10-01", settled: true });

    const overview = settlementOverview(buildYearBooks({ gigs: [gig] }), today);

    expect(groupOf(overview, gig.id)).toBe("settled");
  });

  test("compares a settled gig without entries with an actual of nothing", () => {
    const gig = buildYearGig({ settled: true, expected: plan(500) });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig] }), today).groups.settled;

    expect(row).toMatchObject({ planned: 500, actual: 0, difference: -500, entryCount: 0 });
  });

  test("compares a settled tour without entries with an actual of nothing", () => {
    const tour = buildYearTour({ settled: true });
    const gig = buildYearGig({ tour, settled: true, expected: plan(500) });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig] }), today).groups.settled;

    expect(row).toMatchObject({
      planned: 500,
      actual: 0,
      difference: -500,
      gigs: [{ planned: 500, actual: 0, difference: -500 }],
    });
  });

  test("puts a cancelled gig with entries from the past among the ones to settle", () => {
    const gig = buildYearGig({ date: "2026-06-01", status: "cancelled", entries: [expense(80)] });

    const overview = settlementOverview(buildYearBooks({ gigs: [gig] }), today);

    expect(groupOf(overview, gig.id)).toBe("toSettle");
  });

  test("plans only a confirmed gig", () => {
    const gig = buildYearGig({ date: "2026-06-01", status: "cancelled", expected: plan(500) });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig] }), today).groups.toSettle;

    expect(row).toMatchObject({ planned: null, difference: null });
  });

  test("compares a gig's plan with its entries", () => {
    const gig = buildYearGig({
      date: "2026-11-22",
      expected: { income: 1080, travel: 310, support: 150, rent: null },
      entries: [income(1080), expense(362.5), expense(150), income(96)],
    });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig] }), today).groups.toSettle;

    expect(row).toMatchObject({ planned: 620, actual: 663.5, difference: 43.5, entryCount: 4 });
  });

  test.for([
    { name: "no plan", fee: null, entries: [income(300)], planned: null, actual: 300 },
    { name: "no entries", fee: 400, entries: [], planned: 400, actual: null },
  ])("leaves the difference empty with $name", ({ fee, entries, planned, actual }) => {
    const gig = buildYearGig({
      date: "2026-11-01",
      expected: { income: fee, travel: null, support: null, rent: null },
      entries,
    });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig] }), today).groups.toSettle;

    expect(row).toMatchObject({ planned, actual, difference: null });
  });

  test("counts the entries someone still holds or paid out of pocket as open", () => {
    const person = buildPerson();
    const gig = buildYearGig({
      date: "2026-11-01",
      entries: [
        { ...expense(50), heldBy: person },
        { ...income(80), heldBy: person, settledAt: new Date("2026-11-20") },
        expense(30),
      ],
      payout: { paid: 2, total: 5 },
    });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig] }), today).groups.toSettle;

    expect(row).toMatchObject({ entryCount: 3, openCount: 1, payout: { paid: 2, total: 5 } });
  });

  test("counts a band-account expense still to pay as open until it is paid", () => {
    const gig = buildYearGig({
      date: "2026-11-01",
      entries: [
        { ...expense(150), payLater: true },
        { ...expense(90), payLater: true, settledAt: new Date("2026-11-20") },
      ],
    });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig] }), today).groups.toSettle;

    expect(row).toMatchObject({ entryCount: 2, openCount: 1 });
  });

  test("makes one row per tour with its gigs and its own entries as lines", () => {
    const tour = buildYearTour();
    const onTour = (date: string, fee: number, entries: LedgerEntry[]) =>
      buildYearGig({ tour, date, expected: plan(fee), entries });
    const first = onTour("2026-11-14", 200, [income(250)]);
    const second = onTour("2026-11-15", 300, [income(280)]);
    const offered = buildYearGig({
      tour,
      date: "2026-11-16",
      status: "pending",
      expected: plan(100),
    });
    const own = buildTourEntry({ ...expense(40), tour });
    const books = buildYearBooks({ gigs: [first, second, offered], tourEntries: [own] });

    const [row] = settlementOverview(books, today).groups.toSettle;
    assert(row?.kind === "tour");

    expect(row).toMatchObject({
      kind: "tour",
      date: "2026-11-14",
      planned: 500,
      actual: 490,
      difference: -10,
      entryCount: 3,
      own: { actual: -40, entryCount: 1 },
    });
    expect(row.gigs).toMatchObject([
      { gig: { id: first.id }, planned: 200, actual: 250 },
      { gig: { id: second.id }, planned: 300, actual: 280 },
      { gig: { id: offered.id }, planned: null, actual: null },
    ]);
  });

  test("plans a tour's travel on its own line, not on its gigs", () => {
    const tour = buildYearTour();
    const travelling = (fee: number, travel: number) =>
      buildYearGig({
        tour,
        date: "2026-11-14",
        expected: { income: fee, travel, support: null, rent: null },
      });
    const books = buildYearBooks({ gigs: [travelling(300, 90), travelling(500, 60.5)] });

    const [row] = settlementOverview(books, today).groups.toSettle;
    assert(row?.kind === "tour");

    expect(row.planned).toBe(649.5);
    expect(row.gigs.map((line) => line.planned)).toStrictEqual([300, 500]);
    expect(row.own).toStrictEqual({
      planned: -150.5,
      actual: null,
      difference: null,
      entryCount: 0,
    });
  });

  test("compares a tour's own entries with its planned travel", () => {
    const tour = buildYearTour();
    const gig = buildYearGig({
      tour,
      date: "2026-11-14",
      expected: { income: 300, travel: 90, support: null, rent: null },
    });
    const fuel = buildTourEntry({ ...expense(120), tour });

    const [row] = settlementOverview(buildYearBooks({ gigs: [gig], tourEntries: [fuel] }), today)
      .groups.toSettle;
    assert(row?.kind === "tour");

    expect(row.own).toStrictEqual({ planned: -90, actual: -120, difference: -30, entryCount: 1 });
  });

  test("keeps a tour upcoming until its last gig is played", () => {
    const tour = buildYearTour();
    const gigs = [
      buildYearGig({ tour, date: "2026-11-28" }),
      buildYearGig({ tour, date: "2026-12-02" }),
    ];

    const overview = settlementOverview(buildYearBooks({ gigs }), today);

    expect(groupOf(overview, tour.id)).toBe("upcoming");
  });

  test("keeps a tour upcoming while its last gig in the next year is ahead", () => {
    const tour = buildYearTour({ lastDay: "2027-01-02" });
    const gigs = [buildYearGig({ tour, date: "2026-12-28" })];

    const overview = settlementOverview(buildYearBooks({ gigs }), "2026-12-30");

    expect(groupOf(overview, tour.id)).toBe("upcoming");
  });

  test("keeps a tour upcoming that only has an early entry in this year", () => {
    const tour = buildYearTour({ lastDay: "2027-03-01" });
    const tourEntries = [buildTourEntry({ ...expense(300), tour, date: "2026-10-01" })];

    const overview = settlementOverview(buildYearBooks({ tourEntries }), today);

    expect(groupOf(overview, tour.id)).toBe("upcoming");
  });

  test("puts a settled tour with its payouts among the settled ones", () => {
    const tour = buildYearTour({ settled: true, payout: { paid: 3, total: 5 } });
    const gigs = [buildYearGig({ tour, date: "2026-09-26", settled: true })];

    const [row] = settlementOverview(buildYearBooks({ gigs }), today).groups.settled;

    expect(row).toMatchObject({ kind: "tour", payout: { paid: 3, total: 5 } });
  });

  test("lists the open groups oldest first and the settled ones newest first", () => {
    const gigs = [
      dated("2026-11-20"),
      dated("2026-10-01"),
      dated("2026-12-20"),
      dated("2026-12-10"),
      dated("2026-03-01", true),
      dated("2026-09-01", true),
    ];

    const { groups } = settlementOverview(buildYearBooks({ gigs }), today);

    expect(dates(groups.toSettle)).toStrictEqual(["2026-10-01", "2026-11-20"]);
    expect(dates(groups.upcoming)).toStrictEqual(["2026-12-10", "2026-12-20"]);
    expect(dates(groups.settled)).toStrictEqual(["2026-09-01", "2026-03-01"]);
  });

  test("sums the band-level entries", () => {
    const bandEntries = [expense(600), expense(64.9), income(100)];

    const { band } = settlementOverview(buildYearBooks({ bandEntries }), today);

    expect(band).toStrictEqual({ entryCount: 3, actual: -564.9 });
  });

  test("leaves the band result empty without band entries", () => {
    const { band } = settlementOverview(buildYearBooks(), today);

    expect(band).toStrictEqual({ entryCount: 0, actual: null });
  });
});
