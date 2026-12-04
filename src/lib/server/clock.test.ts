import { describe, expect, test } from "vitest";

import { now, toDate, yearStart } from "./clock";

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

  test("yearStart is midnight on 1 January in UTC", () => {
    const start = yearStart(2027);

    expect(start.toString()).toBe("2027-01-01T00:00:00Z");
  });
});
