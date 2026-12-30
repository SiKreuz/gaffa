import { describe, expect, test } from "vitest";

import {
  addDays,
  daysBetween,
  daysUntil,
  formatter,
  mapsSearchUrl,
  parseNumber,
  timeNow,
  todayIso,
} from "./format";

describe("calendar", () => {
  test("counts the days between two dates", () => {
    expect(daysUntil("2026-11-21", "2026-10-28")).toBe(24);
  });

  test.for([
    ["2026-11-14", 3, "2026-11-17"],
    ["2026-11-30", 1, "2026-12-01"],
    ["2026-03-01", -1, "2026-02-28"],
    ["2026-03-28", 2, "2026-03-30"],
  ] as const)("moves %s by %i days to %s", ([date, days, moved]) => {
    expect(addDays(date, days)).toBe(moved);
  });

  test.for([
    { first: "2026-11-14", last: "2026-11-14", expected: ["2026-11-14"] },
    { first: "2026-11-30", last: "2026-12-01", expected: ["2026-11-30", "2026-12-01"] },
    { first: "2026-11-14", last: "2026-11-13", expected: [] },
    { first: "9999-12-30", last: "9999-12-31", expected: ["9999-12-30", "9999-12-31"] },
  ])("lists the days from $first to $last", ({ first, last, expected }) => {
    const days = daysBetween(first, last);

    expect(days).toStrictEqual(expected);
  });

  test("uses the Berlin calendar day", () => {
    expect(todayIso(new Date("2026-10-17T22:30:00Z"))).toBe("2026-10-18");
  });

  test("tells the time of day in Berlin", () => {
    expect(timeNow(new Date("2026-10-17T13:05:00Z"))).toBe("15:05");
  });
});

describe("parseNumber", () => {
  test.for([
    ["12,5", 12.5],
    ["12.5", 12.5],
    [" ", null],
    ["abc", null],
  ] as const)("reads %o as %o", ([input, expected]) => {
    expect(parseNumber(input)).toBe(expected);
  });
});

describe("formatter", () => {
  const de = formatter("de");
  const en = formatter("en");

  test.for([
    { names: ["Mara"], german: "Mara", english: "Mara" },
    { names: ["Mara", "Tim"], german: "Mara und Tim", english: "Mara and Tim" },
    {
      names: ["Lena", "Mara", "Tim"],
      german: "Lena, Mara und Tim",
      english: "Lena, Mara, and Tim",
    },
  ])("joins $names into a sentence", ({ names, german, english }) => {
    expect(de.list(names)).toBe(german);
    expect(en.list(names)).toBe(english);
  });

  test.for([
    ["de", "Fr. 11.12.2026", "Freitag, 11. Dezember 2026", "Dezember 2026", "Dezember"],
    ["en", "Fri, 12/11/2026", "Friday, December 11, 2026", "December 2026", "December"],
  ] as const)("writes dates in %s", ([locale, date, longDate, month, monthName]) => {
    const format = formatter(locale);

    expect([
      format.date("2026-12-11"),
      format.longDate("2026-12-11"),
      format.month("2026-12-11"),
      format.monthName("2026-12-11"),
    ]).toStrictEqual([date, longDate, month, monthName]);
  });

  test.for([
    ["de", "2026-11-17", { weekday: "Di", day: "17", month: "Nov" }],
    ["en", "2026-11-17", { weekday: "Tue", day: "17", month: "Nov" }],
    ["de", "2027-03-02", { weekday: "Di", day: "2", month: "März" }],
  ] as const)("splits a %s date %s into a tile", ([locale, isoDate, expected]) => {
    const tile = formatter(locale).dateTile(isoDate);

    expect(tile).toStrictEqual(expected);
  });

  test.for([
    ["de", "2026-11-14", "Sa 14. Nov"],
    ["en", "2026-11-14", "Sat 14 Nov"],
    ["de", "2027-03-02", "Di 2. März"],
  ] as const)("writes a %s date %s as a short day", ([locale, isoDate, expected]) => {
    const day = formatter(locale).shortDay(isoDate);

    expect(day).toBe(expected);
  });

  test.for([
    { isoDate: "2026-12-11", expected: "Freitag, 11. Dezember 2026" },
    { isoDate: "2027-01-03", expected: "Sonntag, 3. Januar 2027" },
  ])("writes $isoDate out in full in German", ({ isoDate, expected }) => {
    expect(de.longDate(isoDate)).toBe(expected);
  });

  test.for([
    [45, "45 min"],
    [120, "2 h"],
    [91, "1 h 31 min"],
    [null, "–"],
  ] as const)("writes %o minutes as %s", ([minutes, expected]) => {
    expect(en.duration(minutes)).toBe(expected);
  });

  test("writes input numbers without grouping and rounding noise", () => {
    expect(de.number(1925.1999999999998)).toBe("1925,2");
    expect(de.number(1.659)).toBe("1,659");
    expect(de.number(null)).toBe("");
  });

  test("writes money and input numbers per locale", () => {
    expect(de.money(1234.5)).toBe("1.234,5\u00A0€");
    expect(en.money(1234.5)).toBe("€1,234.5");
    expect(en.money(null)).toBe("–");
    expect(de.number(12.5)).toBe("12,5");
    expect(en.number(12.5)).toBe("12.5");
    expect(en.number(1925.1999999999998)).toBe("1925.2");
  });

  test.for([
    [800, "800,00 €", "€800.00", "+800,00 €"],
    [-18.2, "-18,20 €", "-€18.20", "-18,20 €"],
    [0, "0,00 €", "€0.00", "0,00 €"],
  ] as const)("writes the booked amount %s with cents", ([value, german, english, signed]) => {
    expect(de.amount(value)).toBe(german);
    expect(en.amount(value)).toBe(english);
    expect(de.signedAmount(value)).toBe(signed);
  });

  test("writes a missing booked amount as a dash", () => {
    expect(de.amount(null)).toBe("–");
    expect(de.signedAmount(null)).toBe("–");
  });

  test.for([
    ["2026-10-17", "Heute", "Today"],
    ["2026-10-18", "Morgen", "Tomorrow"],
    ["2026-10-16", "Gestern", "Yesterday"],
    ["2026-10-19", "in 2 Tagen", "in 2 days"],
    ["2026-10-15", "vor 2 Tagen", "2 days ago"],
  ] as const)("describes %s relative to 2026-10-17", ([isoDate, german, english]) => {
    expect([
      de.relativeDay(isoDate, "2026-10-17"),
      en.relativeDay(isoDate, "2026-10-17"),
    ]).toStrictEqual([german, english]);
  });

  test.for([
    [512, "1 KB", "1 KB"],
    [290_816, "284 KB", "284 KB"],
    [1_048_575, "1024 KB", "1024 KB"],
    [3_565_158, "3,4 MB", "3.4 MB"],
    [26_214_400, "25 MB", "25 MB"],
  ] as const)("writes %i bytes as %s", ([bytes, german, english]) => {
    expect([de.fileSize(bytes), en.fileSize(bytes)]).toStrictEqual([german, english]);
  });

  test.for([
    { start: "2027-06-11", end: "2027-06-13", expected: ["11.–13.06.", "6/11 – 6/13"] },
    { start: "2027-06-30", end: "2027-07-02", expected: ["30.06. – 02.07.", "6/30 – 7/2"] },
    { start: "2027-06-11", end: "2027-06-11", expected: ["11.06.", "06/11"] },
  ])("writes the days from $start to $end", ({ start, end, expected }) => {
    const ranges = [de.dayRange(start, end), en.dayRange(start, end)];

    expect(ranges).toStrictEqual(expected);
  });

  test("writes the day and month of a date", () => {
    expect([de.dayMonthOf("2027-06-01"), en.dayMonthOf("2027-06-01")]).toStrictEqual([
      "01.06.",
      "06/01",
    ]);
  });

  test("writes the Berlin day and month of a moment", () => {
    const moment = new Date("2026-10-11T22:30:00Z");

    expect([de.dayMonth(moment), en.dayMonth(moment)]).toStrictEqual(["12.10.", "10/12"]);
    expect([de.dayMonthYear(moment), en.dayMonthYear(moment)]).toStrictEqual([
      "12.10.2026",
      "10/12/2026",
    ]);
  });

  test("reads back what it writes in either locale", () => {
    expect(parseNumber(en.number(12.5))).toBe(12.5);
    expect(parseNumber(de.number(12.5))).toBe(12.5);
  });
});

describe("mapsSearchUrl", () => {
  test("searches Google Maps for the encoded query", () => {
    const result = mapsSearchUrl("Karl-Liebknecht-Str. 12 & 14, Leipzig");

    expect(result).toBe(
      "https://www.google.com/maps/search/?api=1&query=Karl-Liebknecht-Str.%2012%20%26%2014%2C%20Leipzig",
    );
  });
});
