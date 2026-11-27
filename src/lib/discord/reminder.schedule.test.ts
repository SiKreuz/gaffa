import { describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";

import { isDue, isRunTime, reminderStatus, reminderWindowEnd } from "./reminder";

const today = "2026-11-07";

function inDays(days: number): string {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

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
    expect(reminderWindowEnd("2026-12-28", days)).toBe(end);
  });
});

describe("isRunTime", () => {
  test.for([
    ["before 10:00 in Berlin", "2026-11-07T08:59:00Z", null, false],
    ["at 10:00 in Berlin", "2026-11-07T09:00:00Z", null, true],
    ["at 10:00 in Berlin in summer", "2026-07-07T08:00:00Z", null, true],
    ["after a run today", "2026-11-07T15:00:00Z", "2026-11-07", false],
    ["after a run yesterday", "2026-11-07T15:00:00Z", "2026-11-06", true],
  ] as const)("runs %s: %s", ([, now, lastRun, expected]) => {
    expect(isRunTime(new Date(now), lastRun, "10:00")).toBe(expected);
  });

  test.for([
    ["before 07:30 in Berlin", "2026-11-07T06:29:00Z", false],
    ["at 07:30 in Berlin", "2026-11-07T06:30:00Z", true],
  ] as const)("runs at the chosen time %s: %s", ([, now, expected]) => {
    expect(isRunTime(new Date(now), null, "07:30")).toBe(expected);
  });
});

describe("reminderStatus", () => {
  const week = { days: 7, time: "10:00" };
  const morning = new Date("2026-11-07T08:00:00Z");
  const evening = new Date("2026-11-07T18:00:00Z");

  test("plans the reminder a week before a gig further away", () => {
    const gig = { date: "2026-11-20", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, morning, week)).toStrictEqual({ kind: "planned", on: "2026-11-13" });
  });

  test("plans the reminder the configured number of days before the gig", () => {
    const gig = { date: "2026-11-20", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, morning, { days: 3, time: "10:00" })).toStrictEqual({
      kind: "planned",
      on: "2026-11-17",
    });
  });

  test.for([
    ["before", morning, true],
    ["after", evening, false],
  ] as const)("expects a due reminder %s today's run: today %s", ([, now, beforeRun]) => {
    const gig = { date: "2026-11-10", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, now, week)).toStrictEqual({ kind: "due", today: beforeRun });
  });

  test("expects a reminder for a gig today before today's run", () => {
    const gig = { date: "2026-11-07", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, morning, week)).toStrictEqual({ kind: "due", today: true });
  });

  test("reports a missed reminder for a gig today after today's run", () => {
    const gig = { date: "2026-11-07", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, evening, week)).toStrictEqual({ kind: "missed" });
  });

  test("reports the Berlin day it was sent", () => {
    const announcedAt = new Date("2026-11-06T23:30:00Z");
    const gig = { date: "2026-11-10", status: "confirmed" as const, announcedAt };

    expect(reminderStatus(gig, evening, week)).toStrictEqual({ kind: "sent", on: "2026-11-07" });
  });

  test.for(["pending", "declined", "cancelled"] as const)(
    "shows nothing for a gig that is %s",
    (status) => {
      const gig = { date: "2026-11-10", status, announcedAt: null };

      expect(reminderStatus(gig, morning, week)).toBeNull();
    },
  );

  test("shows nothing for a past gig that was never announced", () => {
    const gig = { date: "2026-11-06", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, morning, week)).toBeNull();
  });

  test("plans a same-day reminder on the gig date", () => {
    const gig = { date: "2026-11-08", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, morning, { days: 0, time: "07:00" })).toStrictEqual({
      kind: "planned",
      on: "2026-11-08",
    });
  });

  test.for([
    ["before", "2026-11-07T05:59:00Z", { kind: "due", today: true }],
    ["after", "2026-11-07T06:00:00Z", { kind: "missed" }],
  ] as const)("judges a same-day reminder %s the chosen time", ([, now, expected]) => {
    const gig = { date: "2026-11-07", status: "confirmed" as const, announcedAt: null };

    expect(reminderStatus(gig, new Date(now), { days: 0, time: "07:00" })).toStrictEqual(expected);
  });
});
