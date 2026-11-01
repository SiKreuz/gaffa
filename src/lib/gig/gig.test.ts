import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { buildCar, buildGigDeal, buildGigTravel, buildSettings } from "#lib/testing/fixtures.js";

import { byStatus, gigFigures, gigOverview, monthGroups, openItems, statusCounts } from "./gig";

const today = "2026-10-27";

const settled = {
  basics: { date: "2026-11-01" },
  venue: { name: faker.company.name() },
  tech: { riderSent: true, backline: [{ provider: "band" as const }] },
  deal: { invoiceStatus: "open" as const, dealType: "fixedFee" as const },
};

describe("openItems", () => {
  test.for([
    { name: "lists nothing for a settled upcoming gig", gig: settled, expected: [] },
    {
      name: "asks to clear up backline with an unclear provider",
      gig: {
        ...settled,
        tech: {
          riderSent: true,
          backline: [{ provider: "band" as const }, { provider: "unclear" as const }],
        },
      },
      expected: ["Backline klären"],
    },
    {
      name: "asks to send the tech rider",
      gig: { ...settled, tech: { riderSent: false, backline: [] } },
      expected: ["Tech Rider schicken"],
    },
    {
      name: "reports a missing venue",
      gig: { ...settled, venue: null },
      expected: ["Venue fehlt"],
    },
    {
      name: "asks for an invoice after a paid gig",
      gig: { ...settled, basics: { date: "2026-10-26" } },
      expected: ["Rechnung stellen"],
    },
    {
      name: "asks for no invoice on the day of the gig",
      gig: { ...settled, basics: { date: today } },
      expected: [],
    },
    {
      name: "asks for no invoice after an unpaid gig",
      gig: {
        ...settled,
        basics: { date: "2026-10-26" },
        deal: { invoiceStatus: "open" as const, dealType: "unpaid" as const },
      },
      expected: [],
    },
    {
      name: "asks for no invoice once it is sent",
      gig: {
        ...settled,
        basics: { date: "2026-10-26" },
        deal: { invoiceStatus: "invoiced" as const, dealType: "fixedFee" as const },
      },
      expected: [],
    },
    {
      name: "lists every open item in order",
      gig: {
        basics: { date: "2026-10-26" },
        venue: null,
        tech: { riderSent: false, backline: [{ provider: "unclear" as const }] },
        deal: { invoiceStatus: "open" as const, dealType: "doorDeal" as const },
      },
      expected: ["Backline klären", "Tech Rider schicken", "Venue fehlt", "Rechnung stellen"],
    },
  ])("$name", ({ gig, expected }) => {
    const items = openItems(gig, today);

    expect(items).toStrictEqual(expected);
  });
});

describe("byStatus", () => {
  const option = { date: "2026-11-02", status: "option" as const };
  const confirmed = { date: "2026-11-05", status: "confirmed" as const };

  test.for([
    { status: null, expected: [option, confirmed] },
    { status: "option" as const, expected: [option] },
  ])("keeps the gigs with status $status", ({ status, expected }) => {
    const visible = byStatus([option, confirmed], status);

    expect(visible).toStrictEqual(expected);
  });
});

describe("gigOverview", () => {
  const played = { id: faker.string.uuid(), date: "2026-10-20", status: "played" as const };
  const cancelled = { id: faker.string.uuid(), date: "2026-10-27", status: "cancelled" as const };
  const option = { id: faker.string.uuid(), date: "2026-11-02", status: "option" as const };
  const confirmed = { id: faker.string.uuid(), date: "2026-11-05", status: "confirmed" as const };
  const gigs = [played, cancelled, option, confirmed];

  test.for([
    {
      name: "splits at today and skips cancelled gigs for the next one",
      status: null,
      expected: { upcoming: [cancelled, option, confirmed], past: [played], next: option },
    },
    {
      name: "shows only gigs with the filtered status",
      status: "confirmed" as const,
      expected: { upcoming: [confirmed], past: [], next: confirmed },
    },
    {
      name: "has no next gig when every upcoming one is cancelled",
      status: "cancelled" as const,
      expected: { upcoming: [cancelled], past: [], next: undefined },
    },
  ])("$name", ({ status, expected }) => {
    const overview = gigOverview(gigs, status, today);

    expect(overview).toStrictEqual(expected);
  });

  test("lists past gigs newest first", () => {
    const older = { id: faker.string.uuid(), date: "2026-09-01", status: "played" as const };

    const overview = gigOverview([older, played], null, today);

    expect(overview.past).toStrictEqual([played, older]);
  });
});

describe("gigFigures", () => {
  const deal = buildGigDeal({ dealType: "fixedFee", fee: 500 });
  const settings = buildSettings({ bandSize: 4, dieselPrice: 2 });
  const travel = buildGigTravel({
    distanceKm: 100,
    returnKm: 90,
    tolls: 5,
    cars: [buildCar({ consumption: 10, fuel: "diesel" })],
  });

  test("counts a gig without a tour as a round trip from home", () => {
    const figures = gigFigures({ deal, travel, tourLeg: null }, settings);

    expect(figures).toStrictEqual({
      people: 4,
      prices: { petrol: settings.petrolPrice, diesel: 2 },
      tripKm: 200,
      cost: 45,
      net: 455,
      perPerson: 113.75,
    });
  });

  test("counts a tour stop that drives on only one way", () => {
    const figures = gigFigures({ deal, travel, tourLeg: { returnsHome: false } }, settings);

    expect(figures).toMatchObject({ tripKm: 100, cost: 25, net: 475 });
  });

  test("counts the last tour stop with the drive home", () => {
    const figures = gigFigures({ deal, travel, tourLeg: { returnsHome: true } }, settings);

    expect(figures).toMatchObject({ tripKm: 190, net: 457 });
  });

  test("leaves distance and cost open without a route", () => {
    const figures = gigFigures(
      { deal, travel: buildGigTravel({ distanceKm: null }), tourLeg: null },
      settings,
    );

    expect(figures).toMatchObject({ tripKm: null, cost: null, net: 500 });
  });
});

describe("monthGroups", () => {
  const tour = { id: faker.string.uuid(), name: faker.music.album() };
  const listed = (date: string, onTour: typeof tour | null, tripKm: number | null) => ({
    id: faker.string.uuid(),
    date,
    tour: onTour,
    tripKm,
  });

  test("groups gigs by month and runs of the same tour", () => {
    const solo = listed("2026-12-05", null, 212);
    const first = listed("2027-01-15", tour, 398);
    const second = listed("2027-01-16", tour, null);
    const after = listed("2027-01-30", null, 40);

    const groups = monthGroups([solo, first, second, after]);

    expect(groups).toStrictEqual([
      { month: "2026-12", runs: [{ tour: null, km: 212, gigs: [solo] }] },
      {
        month: "2027-01",
        runs: [
          { tour, km: 398, gigs: [first, second] },
          { tour: null, km: 40, gigs: [after] },
        ],
      },
    ]);
  });
});

describe("statusCounts", () => {
  test("counts gigs per status", () => {
    const gigs = [
      { status: "option" as const },
      { status: "option" as const },
      { status: "contracted" as const },
    ];

    const counts = statusCounts(gigs);

    expect(counts).toStrictEqual({
      inquiry: 0,
      option: 2,
      confirmed: 0,
      contracted: 1,
      played: 0,
      cancelled: 0,
    });
  });
});
