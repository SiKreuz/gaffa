import { describe, expect, test } from "vitest";

import { dateProblem, datePattern, formatDate, isCompleteDate, parseDate } from "./dateInput";

const german = datePattern("de-DE");
const american = datePattern("en-US");
const today = "2026-12-04";

describe("datePattern", () => {
  test.for([
    ["de-DE", ["day", "month", "year"], "."],
    ["en-US", ["month", "day", "year"], "/"],
    ["en-GB", ["day", "month", "year"], "/"],
  ] as const)("reads the field order and separator of %s", ([tag, order, separator]) => {
    const pattern = datePattern(tag);

    expect(pattern).toStrictEqual({ order, separator });
  });
});

describe("formatDate", () => {
  test.for([
    [german, "2026-12-04", "04.12.2026"],
    [american, "2026-12-04", "12/04/2026"],
    [german, "", ""],
  ] as const)("formats %o %s as %s", ([pattern, iso, expected]) => {
    const text = formatDate(iso, pattern);

    expect(text).toBe(expected);
  });
});

describe("parseDate", () => {
  test.for([
    ["04.12.2026", "2026-12-04"],
    ["4.12.2026", "2026-12-04"],
    ["4.12.26", "2026-12-04"],
    ["4.12.", "2026-12-04"],
    ["4.12", "2026-12-04"],
    ["4,12,2026", "2026-12-04"],
    ["4/12/2026", "2026-12-04"],
    ["4-12-2026", "2026-12-04"],
    ["4 12 2026", "2026-12-04"],
    ["04122026", "2026-12-04"],
    ["041226", "2026-12-04"],
    ["0412", "2026-12-04"],
    [" 29.02.2028 ", "2028-02-29"],
    ["2026-12-04", "2026-12-04"],
    ["", ""],
    ["  ", ""],
  ] as const)("reads German %o as %s", ([text, expected]) => {
    const iso = parseDate(text, german, today);

    expect(iso).toBe(expected);
  });

  test.for([
    ["12/04/2026", "2026-12-04"],
    ["12/4/26", "2026-12-04"],
    ["12/4", "2026-12-04"],
    ["12042026", "2026-12-04"],
  ] as const)("reads American %o as %s", ([text, expected]) => {
    const iso = parseDate(text, american, today);

    expect(iso).toBe(expected);
  });

  test.for([
    ["5.1.", "2026-12-29", "2027-01-05"],
    ["0501", "2026-12-29", "2027-01-05"],
    ["31.1.", "2026-12-01", "2027-01-31"],
    ["31.1.", "2026-11-30", "2026-01-31"],
    ["29.2.", "2027-12-30", "2028-02-29"],
    ["28.12.", "2027-01-03", "2026-12-28"],
    ["10.12.", "2027-01-10", "2026-12-10"],
    ["9.12.", "2027-01-10", "2027-12-09"],
    ["1.11.", "2027-03-01", "2027-11-01"],
    ["5.1.26", "2026-12-29", "2026-01-05"],
    ["5.1.2026", "2026-12-29", "2026-01-05"],
  ] as const)("reads German %o typed on %s as %s", ([text, typedOn, expected]) => {
    const iso = parseDate(text, german, typedOn);

    expect(iso).toBe(expected);
  });

  test("reads an American date without a year in December as next January", () => {
    const iso = parseDate("1/5", american, "2026-12-29");

    expect(iso).toBe("2027-01-05");
  });

  test("refuses a day that no year around today has", () => {
    const iso = parseDate("31.2.", german, "2026-12-29");

    expect(iso).toBeNull();
  });

  test.for([
    "31.02.2026",
    "29.02.2027",
    "0.12.2026",
    "4.13.2026",
    "4.12.202",
    "4.12.2026.1",
    "4",
    "12345",
    "abc",
    "4.Dez.2026",
    "01.01.0026",
    "0026-01-01",
    "2026-02-31",
  ])("refuses %o", (text) => {
    const iso = parseDate(text, german, today);

    expect(iso).toBeNull();
  });
});

describe("dateProblem", () => {
  test.for([
    [{ value: "2026-12-04", min: "", max: "", unreadable: true }, "unreadable"],
    [{ value: "2026-12-04", min: "2026-12-05", max: "", unreadable: false }, "early"],
    [{ value: "2026-12-04", min: "", max: "2026-12-03", unreadable: false }, "late"],
    [{ value: "2026-12-04", min: "2026-12-04", max: "2026-12-04", unreadable: false }, undefined],
    [{ value: "", min: "2026-12-05", max: "2026-12-03", unreadable: false }, undefined],
  ] as const)("finds %o to be %s", ([state, expected]) => {
    const problem = dateProblem(state);

    expect(problem).toBe(expected);
  });
});

describe("isCompleteDate", () => {
  test.for([
    ["04.12.2026", true],
    ["4.12.2026", true],
    ["2026-12-04", true],
    ["04122026", true],
    ["4.12.20", false],
    ["041226", false],
    ["0412", false],
    ["4.12.", false],
    ["31.02.2026", false],
  ] as const)("says %o is complete: %s", ([text, expected]) => {
    const complete = isCompleteDate(text, german, today);

    expect(complete).toBe(expected);
  });
});
