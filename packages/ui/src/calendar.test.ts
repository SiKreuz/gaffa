import { describe, expect, test } from "vitest";

import {
  addDays,
  addMonths,
  clampDate,
  keyTarget,
  monthGrid,
  todayIso,
  weekStart,
} from "./calendar";

describe("todayIso", () => {
  test("gives the local calendar day", () => {
    const today = todayIso(new Date(2026, 11, 4, 23, 30));

    expect(today).toBe("2026-12-04");
  });
});

describe("addDays and addMonths", () => {
  test.for([
    ["2026-12-31", 1, "2027-01-01"],
    ["2026-03-01", -1, "2026-02-28"],
    ["2026-12-04", 7, "2026-12-11"],
  ] as const)("moves %s by %i days to %s", ([iso, days, expected]) => {
    const moved = addDays(iso, days);

    expect(moved).toBe(expected);
  });

  test.for([
    ["2026-01-31", 1, "2026-02-28"],
    ["2026-12-04", 1, "2027-01-04"],
    ["2026-03-31", -1, "2026-02-28"],
    ["2028-02-29", 12, "2029-02-28"],
  ] as const)("moves %s by %i months to %s", ([iso, months, expected]) => {
    const moved = addMonths(iso, months);

    expect(moved).toBe(expected);
  });
});

describe("weekStart", () => {
  test.for([
    ["de-DE", 1],
    ["en-GB", 1],
    ["en-US", 0],
    ["de", 1],
  ] as const)("starts %s weeks on day %i", ([tag, expected]) => {
    const start = weekStart(tag);

    expect(start).toBe(expected);
  });
});

describe("monthGrid", () => {
  test("fills whole Monday weeks around the month", () => {
    const weeks = monthGrid("2026-12-17", 1);

    expect(weeks).toHaveLength(5);
    expect(weeks[0]?.[0]).toBe("2026-11-30");
    expect(weeks[4]?.[6]).toBe("2027-01-03");
  });

  test("starts weeks on Sunday when asked", () => {
    const weeks = monthGrid("2026-02-10", 0);

    expect(weeks).toHaveLength(4);
    expect(weeks[0]?.[0]).toBe("2026-02-01");
    expect(weeks[3]?.[6]).toBe("2026-02-28");
  });
});

describe("clampDate", () => {
  test.for([
    ["2026-12-04", "2026-12-10", "", "2026-12-10"],
    ["2026-12-04", "", "2026-12-01", "2026-12-01"],
    ["2026-12-04", "2026-12-01", "2026-12-10", "2026-12-04"],
  ] as const)("keeps %s between %o and %o", ([iso, min, max, expected]) => {
    const clamped = clampDate(iso, min, max);

    expect(clamped).toBe(expected);
  });
});

describe("keyTarget", () => {
  test.for([
    ["ArrowLeft", false, "2026-12-03"],
    ["ArrowRight", false, "2026-12-05"],
    ["ArrowUp", false, "2026-11-27"],
    ["ArrowDown", false, "2026-12-11"],
    ["Home", false, "2026-11-30"],
    ["End", false, "2026-12-06"],
    ["PageUp", false, "2026-11-04"],
    ["PageDown", false, "2027-01-04"],
    ["PageUp", true, "2025-12-04"],
    ["PageDown", true, "2027-12-04"],
    ["Enter", false, undefined],
  ] as const)("moves from Friday 2026-12-04 on %s (shift %s) to %s", ([key, shift, expected]) => {
    const target = keyTarget({ key, shiftKey: shift }, "2026-12-04", 1);

    expect(target).toBe(expected);
  });
});
