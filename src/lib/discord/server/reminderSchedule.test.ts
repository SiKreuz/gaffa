import { describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import { toDay, toTime } from "#lib/server/clock.js";

import { isDue, isRunTime, reminderWindowEnd } from "./reminderSchedule";

const today = toDay("2026-11-07");

const inDays = (days: number) => today.add({ days }).toString();

describe("isDue", () => {
  test.for([
    ["confirmed", 7, true],
    ["confirmed", 0, true],
    ["confirmed", 3, true],
    ["confirmed", 8, false],
    ["confirmed", -1, false],
    ["pending", 7, false],
    ["declined", 7, false],
    ["cancelled", 7, false],
  ] as const satisfies [GigStatus, number, boolean][])(
    "%s in %i days is due: %s",
    ([status, days, due]) => {
      const gig = { date: inDays(days), status, announcedAt: null };

      expect(isDue(gig, today, 7)).toBe(due);
    },
  );

  test.for([
    [0, true],
    [1, false],
  ] as const)("is due %i days ahead with a same-day reminder: %s", ([days, due]) => {
    const gig = { date: inDays(days), status: "confirmed" as const, announcedAt: null };

    expect(isDue(gig, today, 0)).toBe(due);
  });

  test.for([
    [14, true],
    [15, false],
  ] as const)("is due %i days ahead with a 14-day reminder: %s", ([days, due]) => {
    const gig = { date: inDays(days), status: "confirmed" as const, announcedAt: null };

    expect(isDue(gig, today, 14)).toBe(due);
  });

  test("is not due once announced", () => {
    const gig = { date: inDays(3), status: "confirmed" as const, announcedAt: new Date() };

    expect(isDue(gig, today, 7)).toBe(false);
  });
});

describe("reminderWindowEnd", () => {
  test.for([
    [7, "2027-01-04"],
    [3, "2026-12-31"],
  ] as const)("ends %i days after today on %s", ([days, end]) => {
    expect(reminderWindowEnd(toDay("2026-12-28"), days).toString()).toBe(end);
  });
});

describe("isRunTime", () => {
  test.for([
    ["before 10:00 in Berlin", "2026-11-07T08:59:00Z", null, false],
    ["at 10:00 in Berlin", "2026-11-07T09:00:00Z", null, true],
    ["at 10:00 in Berlin in summer", "2026-07-07T08:00:00Z", null, true],
    ["after a run today", "2026-11-07T15:00:00Z", toDay("2026-11-07"), false],
    ["after a run yesterday", "2026-11-07T15:00:00Z", toDay("2026-11-06"), true],
  ] as const)("runs %s: %s", ([, at, lastRun, expected]) => {
    expect(isRunTime(Temporal.Instant.from(at), lastRun, toTime("10:00"))).toBe(expected);
  });

  test.for([
    ["before 07:30 in Berlin", "2026-11-07T06:29:00Z", false],
    ["at 07:30 in Berlin", "2026-11-07T06:30:00Z", true],
  ] as const)("runs at the chosen time %s: %s", ([, at, expected]) => {
    expect(isRunTime(Temporal.Instant.from(at), null, toTime("07:30"))).toBe(expected);
  });

  test.for([
    ["2026-11-07T22:49:00Z", false],
    ["2026-11-07T22:50:00Z", true],
    ["2026-11-07T22:54:00Z", true],
  ] as const)("runs a post time of 23:58 at %s: %s", ([at, expected]) => {
    expect(isRunTime(Temporal.Instant.from(at), null, toTime("23:58"))).toBe(expected);
  });
});
