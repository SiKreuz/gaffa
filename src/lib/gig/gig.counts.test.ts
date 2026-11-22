import { describe, expect, test } from "vitest";

import { listedCount, playedCount, statusCounts, upcomingCount } from "./gig";

describe("gig counts", () => {
  test("statusCounts counts gigs per status", () => {
    const gigs = [
      { status: "pending" as const },
      { status: "pending" as const },
      { status: "declined" as const },
      { status: "requested" as const },
    ];

    const counts = statusCounts(gigs);

    expect(counts).toStrictEqual({
      requested: 1,
      pending: 2,
      confirmed: 0,
      declined: 1,
      cancelled: 0,
    });
  });

  test("playedCount counts confirmed gigs before today", () => {
    const gigs = [
      { date: "2026-10-31", status: "confirmed" as const },
      { date: "2026-10-30", status: "confirmed" as const },
      { date: "2026-11-01", status: "confirmed" as const },
      { date: "2026-10-30", status: "cancelled" as const },
      { date: "2026-10-30", status: "pending" as const },
    ];

    const count = playedCount(gigs, "2026-11-01");

    expect(count).toBe(2);
  });

  test("listedCount counts every gig but the declined ones", () => {
    const count = listedCount({
      requested: 5,
      pending: 2,
      confirmed: 3,
      declined: 4,
      cancelled: 1,
    });

    expect(count).toBe(11);
  });

  test("upcomingCount counts gigs from today on, without requests and declined ones", () => {
    const gigs = [
      { date: "2026-10-26", status: "confirmed" as const },
      { date: "2026-10-27", status: "confirmed" as const },
      { date: "2026-11-02", status: "pending" as const },
      { date: "2026-11-03", status: "cancelled" as const },
      { date: "2026-11-04", status: "requested" as const },
      { date: "2026-11-05", status: "declined" as const },
    ];

    const count = upcomingCount(gigs, "2026-10-27");

    expect(count).toBe(3);
  });
});
