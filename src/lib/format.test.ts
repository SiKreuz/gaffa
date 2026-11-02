import { describe, expect, test } from "vitest";

import {
  formatDate,
  formatDuration,
  formatLongDate,
  formatMoney,
  formatter,
  daysUntil,
  parseNumber,
  relativeDay,
  timeNow,
  todayIso,
} from "./format";

describe("formatLongDate", () => {
  test.for([
    { isoDate: "2026-12-11", expected: "Freitag, 11. Dezember 2026" },
    { isoDate: "2027-01-03", expected: "Sonntag, 3. Januar 2027" },
  ])("writes $isoDate out in full", ({ isoDate, expected }) => {
    const text = formatLongDate(isoDate);

    expect(text).toBe(expected);
  });
});

describe("format", () => {
  test("formats dates in German", () => {
    expect(formatDate("2026-12-11")).toBe("Fr. 11.12.2026");
  });

  test("formats money in euros", () => {
    expect(formatMoney(1234.5).replaceAll(" ", " ")).toBe("1.234,5 €");
    expect(formatMoney(null)).toBe("–");
  });

  test("formats durations", () => {
    expect(formatDuration(45)).toBe("45 min");
    expect(formatDuration(120)).toBe("2 h");
    expect(formatDuration(91)).toBe("1 h 31 min");
  });

  test("describes days relative to today", () => {
    expect(daysUntil("2026-11-21", "2026-10-28")).toBe(24);
    expect(relativeDay("2026-10-17", "2026-10-17")).toBe("Heute");
    expect(relativeDay("2026-10-18", "2026-10-17")).toBe("Morgen");
    expect(relativeDay("2026-10-27", "2026-10-17")).toBe("in 10 Tagen");
    expect(relativeDay("2026-10-15", "2026-10-17")).toBe("vor 2 Tagen");
  });

  test("uses the Berlin calendar day", () => {
    expect(todayIso(new Date("2026-10-17T22:30:00Z"))).toBe("2026-10-18");
  });

  test("tells the time of day in Berlin", () => {
    expect(timeNow(new Date("2026-10-17T13:05:00Z"))).toBe("15:05");
  });
});

describe("numbers", () => {
  test("round-trips German decimals", async () => {
    const { formatNumber } = await import("./format");
    expect(formatNumber(12.5)).toBe("12,5");
    expect(formatNumber(null)).toBe("");
    expect(formatNumber(1925.1999999999998)).toBe("1925,2");
    expect(formatNumber(1.659)).toBe("1,659");
    expect(parseNumber("12,5")).toBe(12.5);
    expect(parseNumber(" ")).toBeNull();
    expect(parseNumber("abc")).toBeNull();
  });
});

describe("formatter", () => {
  const de = formatter("de");
  const en = formatter("en");

  test.for([
    ["de", "Fr. 11.12.2026", "Freitag, 11. Dezember 2026", "Dezember 2026"],
    ["en", "Fri, 12/11/2026", "Friday, December 11, 2026", "December 2026"],
  ] as const)("writes dates in %s", ([locale, date, longDate, month]) => {
    const format = formatter(locale);

    expect([
      format.date("2026-12-11"),
      format.longDate("2026-12-11"),
      format.month("2026-12-11"),
    ]).toStrictEqual([date, longDate, month]);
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

  test("reads back what it writes in either locale", () => {
    expect(parseNumber(en.number(12.5))).toBe(12.5);
    expect(parseNumber(de.number(12.5))).toBe(12.5);
  });
});
