import { describe, expect, test } from "vitest";

import { buildLedgerEntry, buildPerson } from "#lib/testing/financeFixtures.js";
import {
  buildTourEntry,
  buildYearBooks,
  buildYearGig,
  buildYearTour,
} from "#lib/testing/yearFixtures.js";

import { yearOverview } from "./year";
import { csvCell, yearCsv, yearLines } from "./yearCsv";
import type { CsvLine } from "./yearCsv";

const byteOrderMark = String.fromCodePoint(65_279);
const rowsOf = (csv: string) => csv.replace(byteOrderMark, "").split("\r\n");

const sum = (lines: CsvLine[], direction: CsvLine["direction"]) =>
  lines
    .filter((line) => line.direction === direction)
    .reduce((cents, line) => cents + Math.round(line.amount * 100), 0) / 100;

describe("yearLines", () => {
  test("lists every entry and the estimate of a gig without entries, by date", () => {
    const tour = buildYearTour();
    const booked = buildYearGig({
      date: "2026-05-02",
      entries: [buildLedgerEntry({ date: "2026-05-03", direction: "income", amount: 300 })],
    });
    const planned = buildYearGig({
      date: "2026-04-01",
      expected: { income: 500, travel: 88, support: null, rent: null },
    });
    const books = buildYearBooks({
      gigs: [booked, planned],
      tourEntries: [buildTourEntry({ tour, date: "2026-06-01" })],
      bandEntries: [buildLedgerEntry({ date: "2026-01-05" })],
    });

    const lines = yearLines(books);

    expect(lines.map((line) => [line.date, line.scope, line.estimated])).toStrictEqual([
      ["2026-01-05", "band", false],
      ["2026-04-01", "gig", true],
      ["2026-04-01", "gig", true],
      ["2026-05-03", "gig", false],
      ["2026-06-01", "tour", false],
    ]);
    expect(lines[4]?.name).toBe(tour.name);
  });

  test("lists no estimate for a settled gig or tour without entries", () => {
    const expected = { income: 500, travel: 60, support: null, rent: null };
    const tour = buildYearTour({ settled: true });
    const gigs = [
      buildYearGig({ settled: true, expected }),
      buildYearGig({ settled: true, tour, expected }),
    ];

    const lines = yearLines(buildYearBooks({ gigs }));

    expect(lines).toStrictEqual([]);
  });

  test("books the estimate as income, travel and support lines", () => {
    const gig = buildYearGig({ expected: { income: 500, travel: 88, support: 50, rent: null } });

    const lines = yearLines(buildYearBooks({ gigs: [gig] }));

    expect(lines.map((line) => [line.direction, line.category, line.amount])).toStrictEqual([
      ["income", "fee", 500],
      ["expense", "travel", 88],
      ["expense", "support", 50],
    ]);
  });

  test("books a planned loss as a fee expense", () => {
    const gig = buildYearGig({
      expected: { income: -120.5, travel: 88, support: null, rent: null },
    });

    const lines = yearLines(buildYearBooks({ gigs: [gig] }));

    expect(lines.map((line) => [line.direction, line.category, line.amount])).toStrictEqual([
      ["expense", "fee", 120.5],
      ["expense", "travel", 88],
    ]);
  });

  test("books a rented venue's door take as fee and its rent as rent", () => {
    const gig = buildYearGig({ expected: { income: 650, travel: 88, support: null, rent: 300 } });

    const lines = yearLines(buildYearBooks({ gigs: [gig] }));

    expect(lines.map((line) => [line.direction, line.category, line.amount])).toStrictEqual([
      ["income", "fee", 950],
      ["expense", "travel", 88],
      ["expense", "rent", 300],
    ]);
  });

  test("adds up to the year overview's totals", () => {
    const books = buildYearBooks({
      gigs: [
        buildYearGig({ entries: [buildLedgerEntry({ direction: "income", amount: 300.1 })] }),
        buildYearGig({ expected: { income: 500, travel: 88.2, support: 40, rent: null } }),
        buildYearGig({ expected: { income: -120.5, travel: 30, support: null, rent: null } }),
        buildYearGig({ expected: { income: null, travel: 12, support: null, rent: null } }),
      ],
      tourEntries: [buildTourEntry({ direction: "expense", amount: 64.3 })],
      bandEntries: [buildLedgerEntry({ direction: "expense", amount: 250 })],
    });

    const lines = yearLines(books);
    const { totals } = yearOverview(books);

    expect({ income: sum(lines, "income"), costs: sum(lines, "expense") }).toStrictEqual({
      income: totals.income,
      costs: totals.costs,
    });
  });

  test("books a tour's planned travel as one estimated tour line", () => {
    const tour = buildYearTour();
    const onTour = (date: string, fee: number, travel: number) =>
      buildYearGig({ tour, date, expected: { income: fee, travel, support: null, rent: null } });
    const books = buildYearBooks({
      gigs: [onTour("2026-03-01", 300, 90), onTour("2026-03-02", 500, 60.5)],
    });

    const lines = yearLines(books);

    expect(lines.map((line) => [line.scope, line.category, line.amount])).toStrictEqual([
      ["gig", "fee", 300],
      ["tour", "travel", 150.5],
      ["gig", "fee", 500],
    ]);
    expect(lines[1]).toMatchObject({
      date: "2026-03-01",
      name: tour.name,
      direction: "expense",
      estimated: true,
    });
  });

  test("books no planned travel for a tour whose travel is booked", () => {
    const tour = buildYearTour({ travelBooked: true });
    const gig = buildYearGig({
      tour,
      expected: { income: 500, travel: 60, support: null, rent: null },
    });

    const lines = yearLines(buildYearBooks({ gigs: [gig] }));

    expect(lines.map((line) => line.category)).toStrictEqual(["fee"]);
  });

  test("adds up to the year overview's totals with a tour", () => {
    const tour = buildYearTour();
    const books = buildYearBooks({
      gigs: [
        buildYearGig({
          tour,
          expected: { income: 300, travel: 90.1, support: 20, rent: null },
          entries: [buildLedgerEntry({ direction: "income", amount: 280 })],
        }),
        buildYearGig({ tour, expected: { income: 500, travel: 60, support: null, rent: 100 } }),
      ],
      tourEntries: [buildTourEntry({ tour, direction: "expense", amount: 64.3 })],
    });

    const lines = yearLines(books);
    const { totals } = yearOverview(books);

    expect({ income: sum(lines, "income"), costs: sum(lines, "expense") }).toStrictEqual({
      income: totals.income,
      costs: totals.costs,
    });
  });

  test("leaves out a gig whose estimate has no planned income", () => {
    const gig = buildYearGig({ expected: { income: null, travel: 88, support: null, rent: null } });

    const lines = yearLines(buildYearBooks({ gigs: [gig] }));

    expect(lines).toStrictEqual([]);
  });
});

describe("csvCell", () => {
  test.for([
    ['=HYPERLINK("http://evil")', '"\'=HYPERLINK(""http://evil"")"'],
    ["+49 170", "'+49 170"],
    ["-5", "'-5"],
    ["@SUM(A1)", "'@SUM(A1)"],
    ["\tTab", "'\tTab"],
    ["\rReturn", '"\'\rReturn"'],
    ["Saiten; Felle", '"Saiten; Felle"'],
    ['Der "gute" Bus', '"Der ""gute"" Bus"'],
    ["Zeile 1\nZeile 2", '"Zeile 1\nZeile 2"'],
    ["Proberaum", "Proberaum"],
    ["", ""],
  ] as const)("writes %j as %j", ([value, cell]) => {
    expect(csvCell(value)).toBe(cell);
  });
});

describe("yearCsv", () => {
  const mara = buildPerson({ name: "Mara" });
  const strings = buildLedgerEntry({
    date: "2026-09-20",
    direction: "expense",
    category: "gear",
    amount: 1234.5,
    note: "=cmd|' /C calc'!A0",
    heldBy: mara,
  });

  test("starts with a byte order mark and ends every line with CRLF", () => {
    const csv = yearCsv(yearLines(buildYearBooks({ bandEntries: [strings] })), "de");

    expect(csv.startsWith(byteOrderMark)).toBe(true);
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(rowsOf(csv)).toHaveLength(3);
  });

  test("writes German header labels, decimal commas and semicolons", () => {
    const csv = yearCsv(yearLines(buildYearBooks({ bandEntries: [strings] })), "de");

    const [header, line] = rowsOf(csv);

    expect(header).toBe(
      "Datum;Bereich;Gig oder Tour;Art;Kategorie;Notiz;Einnahme;Ausgabe;Bezahlt von / Geld bei;Status;Geschätzt",
    );
    expect(line).toBe(
      `20.09.2026;Band (kein Gig);;Ausgabe;Equipment;'=cmd|' /C calc'!A0;;1234,50;Mara;Offen;nein`,
    );
  });

  const paidAt = new Date("2026-11-20T10:00:00Z");

  test.for([
    ["an expense still to pay", { payLater: true }, "Offen", "Open"],
    ["an expense paid later", { payLater: true, settledAt: paidAt }, "Bezahlt", "Paid"],
    ["an expense paid at once", {}, "", ""],
    ["received income", { direction: "income", settledAt: paidAt }, "Eingegangen", "Received"],
    ["income not ticked yet", { direction: "income" }, "", ""],
  ] as const)("shows the state of %s on the band account", ([, overrides, german, english]) => {
    const entry = buildLedgerEntry({ heldBy: null, ...overrides });
    const lines = yearLines(buildYearBooks({ bandEntries: [entry] }));

    const states = (["de", "en"] as const).map(
      (locale) => rowsOf(yearCsv(lines, locale))[1]?.split(";")[9],
    );

    expect(states).toStrictEqual([german, english]);
  });

  test("follows the locale for the labels only", () => {
    const gig = buildYearGig({
      date: "2026-12-12",
      venue: { name: "Jugendhaus Funke", city: "Kassel" },
      expected: { income: 500, travel: null, support: null, rent: null },
    });

    const [header, line] = rowsOf(yearCsv(yearLines(buildYearBooks({ gigs: [gig] })), "en"));

    expect(header?.split(";")[0]).toBe("Date");
    expect(line).toBe("12.12.2026;Gig;Jugendhaus Funke, Kassel;Income;Fee;;500,00;;;;yes");
  });
});
