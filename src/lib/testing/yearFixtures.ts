import { faker } from "@faker-js/faker/locale/en";

import {
  tourEntrySchema,
  yearBooksSchema,
  yearGigSchema,
  yearTourSchema,
} from "#lib/finance/year.types.js";
import type { TourEntry, YearBooks, YearGig, YearTour } from "#lib/finance/year.types.js";

import { buildGigChoice, buildLedgerEntry, buildPerson, buildTour } from "./financeFixtures";

export const buildYearTour = (overrides: Partial<YearTour> = {}): YearTour =>
  yearTourSchema.parse({
    ...buildTour(),
    settled: false,
    payout: { paid: 0, total: 0 },
    lastDay: null,
    travelBooked: false,
    ...overrides,
  });

export function buildYearGig(overrides: Partial<YearGig> = {}): YearGig {
  const choice = buildGigChoice();
  return yearGigSchema.parse({
    ...choice,
    status: "confirmed",
    lastDay: overrides.date ?? choice.date,
    settled: false,
    payout: { paid: 0, total: 0 },
    tour: null,
    expected: { income: null, travel: null, support: null, rent: null },
    entries: [],
    ...overrides,
  });
}

export const buildTourEntry = (overrides: Partial<TourEntry> = {}): TourEntry =>
  tourEntrySchema.parse({ ...buildLedgerEntry(), tour: buildYearTour(), ...overrides });

export const buildYearBooks = (overrides: Partial<YearBooks> = {}): YearBooks =>
  yearBooksSchema.parse({
    year: faker.number.int({ min: 2020, max: 2030 }),
    gigs: [],
    tourEntries: [],
    bandEntries: [],
    ...overrides,
  });

const income = (amount: number, date: string) =>
  buildLedgerEntry({ direction: "income", category: "fee", amount, date });

const expense = (amount: number, date: string, note?: string) =>
  buildLedgerEntry({
    direction: "expense",
    category: "travel",
    amount,
    date,
    ...(note === undefined ? {} : { note }),
  });

export function exampleYear(): YearBooks {
  const tour = buildYearTour({ name: "Herbsttour 2026", travelBooked: true });
  const onTour = (date: string, entries: YearGig["entries"]) =>
    buildYearGig({
      date,
      tour,
      entries,
      expected: { income: 500, travel: 90, support: null, rent: null },
    });
  return buildYearBooks({
    year: 2026,
    gigs: [
      onTour("2026-10-02", [
        income(700, "2026-10-02"),
        income(80, "2026-10-02"),
        expense(160, "2026-10-02"),
      ]),
      onTour("2026-10-03", [income(150, "2026-10-03"), expense(210, "2026-10-03")]),
      onTour("2026-10-04", [income(890, "2026-10-04"), expense(180, "2026-10-04")]),
      buildYearGig({
        title: "Club Kabelsalat",
        date: "2026-11-14",
        venue: { name: "Club Kabelsalat", city: "Leipzig" },
        entries: [income(1035, "2026-11-15"), expense(198.7, "2026-11-14")],
      }),
      buildYearGig({
        title: "Jugendhaus Funke",
        date: "2026-12-12",
        venue: { name: "Jugendhaus Funke", city: "Kassel" },
        expected: { income: 500, travel: 88, support: null, rent: null },
      }),
    ],
    tourEntries: [buildTourEntry({ ...expense(270, "2026-09-28"), tour })],
    bandEntries: [
      expense(600, "2026-01-05", "Proberaum Jahresmiete"),
      expense(420, "2026-03-12", "Merch-Nachdruck Shirts"),
      { ...expense(64.9, "2026-09-20", "Saiten und Felle"), heldBy: buildPerson({ name: "Mara" }) },
    ],
  });
}

const received = new Date("2026-11-20T12:00:00Z");

const fee = (amount: number, heldBy: YearGig["entries"][number]["heldBy"] = null) =>
  buildLedgerEntry({
    direction: "income",
    category: "fee",
    amount,
    heldBy,
    settledAt: heldBy === null ? received : null,
  });

const cost = (amount: number) => buildLedgerEntry({ direction: "expense", amount });

const planOf = (planned: number, travel: number | null = null) => ({
  income: planned,
  travel,
  support: null,
  rent: null,
});

const settledGig = (date: string, title: string) =>
  buildYearGig({
    date,
    title,
    settled: true,
    payout: { paid: 5, total: 5 },
    expected: planOf(700, 100),
    entries: [fee(710), cost(55)],
  });

export function exampleSettlements(): YearBooks {
  const tour = buildYearTour({ name: "Frühjahrstour 2026" });
  const onTour = (date: string, title: string, planned: number) =>
    buildYearGig({ date, title, tour, expected: planOf(planned), entries: [fee(planned - 20)] });
  return buildYearBooks({
    year: 2026,
    gigs: [
      onTour("2026-11-14", "Naumanns", 520),
      onTour("2026-11-15", "Beatpol", 610),
      buildYearGig({
        date: "2026-11-22",
        title: "Backstage Club",
        venue: { name: "Backstage Club", city: "München" },
        expected: { income: 1080, travel: 310, support: 150, rent: null },
        entries: [fee(1080), cost(362), cost(150), fee(96, buildPerson()), cost(124)],
      }),
      buildYearGig({ date: "2026-11-28", title: "Posthalle", expected: planOf(180) }),
      buildYearGig({ date: "2026-12-12", title: "Hirsch", expected: planOf(450) }),
      buildYearGig({
        date: "2026-12-20",
        title: "Alte Mälzerei",
        status: "pending",
        entries: [cost(50)],
      }),
      settledGig("2026-10-18", "Spectrum"),
      settledGig("2026-09-05", "Sommerdeck"),
      settledGig("2026-07-11", "Feierwerk"),
      settledGig("2026-05-02", "Kulturladen"),
    ],
    tourEntries: [buildTourEntry({ ...cost(180), tour, date: "2026-11-16" })],
    bandEntries: [cost(600), cost(64.9)],
  });
}
