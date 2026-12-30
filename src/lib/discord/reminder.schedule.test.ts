import { describe, expect, test } from "vitest";

import { reminderStatus } from "./reminder";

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

    expect(reminderStatus(gig, evening, week)).toStrictEqual({
      kind: "sent",
      on: "2026-11-07",
      past: false,
    });
  });

  test.for([
    ["2026-11-07", false],
    ["2026-11-06", true],
  ] as const)("marks a reminder sent for a gig on %s as past: %s", ([date, past]) => {
    const announcedAt = new Date("2026-11-01T09:00:00Z");
    const gig = { date, status: "confirmed" as const, announcedAt };

    expect(reminderStatus(gig, evening, week)).toMatchObject({ kind: "sent", past });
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
