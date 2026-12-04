import { describe, expect, test } from "vitest";

import {
  currentDay,
  currentTime,
  dayText,
  fromDate,
  now,
  optionalTime,
  timeText,
  toDate,
  toDay,
  toTime,
  yearStart,
} from "./clock";

describe("clock", () => {
  test("now reads the current instant", () => {
    const before = Date.now();

    const instant = now();

    expect(instant.epochMilliseconds).toBeGreaterThanOrEqual(before);
    expect(instant.epochMilliseconds).toBeLessThanOrEqual(Date.now());
  });

  test("now holds whole milliseconds, as the database does", () => {
    const instant = now();

    expect(instant.epochNanoseconds % 1_000_000n).toBe(0n);
  });

  test("toDate keeps the instant to the millisecond", () => {
    const instant = Temporal.Instant.from("2026-12-04T17:30:12.345Z");

    const date = toDate(instant);

    expect(date.toISOString()).toBe("2026-12-04T17:30:12.345Z");
  });

  test("yearStart is midnight on 1 January in Berlin", () => {
    const start = yearStart(2027);

    expect(start.toString()).toBe("2026-12-31T23:00:00Z");
  });

  test.for([
    { at: "2026-12-04T22:59:59Z", day: "2026-12-04" },
    { at: "2026-12-04T23:00:00Z", day: "2026-12-05" },
    { at: "2026-07-04T21:59:59Z", day: "2026-07-04" },
    { at: "2026-07-04T22:00:00Z", day: "2026-07-05" },
  ])("currentDay at $at is $day in Berlin", ({ at, day }) => {
    const found = currentDay(Temporal.Instant.from(at));

    expect(found.toString()).toBe(day);
  });

  test("toDay and dayText turn a day into text and back", () => {
    const day = toDay("2027-02-28");

    expect(dayText(day)).toBe("2027-02-28");
    expect([toDay(null), dayText(null)]).toStrictEqual([null, null]);
  });

  test("currentTime is the wall clock in Berlin", () => {
    const time = currentTime(Temporal.Instant.from("2026-07-04T08:15:30Z"));

    expect(time.toString()).toBe("10:15:30");
  });

  test("fromDate keeps a Date to the millisecond", () => {
    const instant = fromDate(new Date("2026-12-04T17:30:12.345Z"));

    expect(instant.toString()).toBe("2026-12-04T17:30:12.345Z");
  });

  test("a time of day reads and writes as HH:MM", () => {
    const time = toTime("07:05");

    expect(time.toString()).toBe("07:05:00");
    expect(timeText(time)).toBe("07:05");
  });

  test("an empty time is no time, and no time writes as empty", () => {
    expect([optionalTime(""), timeText(null)]).toStrictEqual([null, ""]);
  });
});
