import { describe, expect, test } from "vitest";

import type { GigStatus } from "#lib/enums.js";
import type { GigId } from "#lib/ids.js";
import { fakeId } from "#lib/testing/ids.js";

import { gigNeighbours } from "./gig";

function gig(date: string, title: string, status: GigStatus = "confirmed") {
  return { id: fakeId("gig"), title, date, status };
}

function neighbour(entry: { id: GigId; date: string }) {
  return { id: entry.id, date: entry.date };
}

describe("gigNeighbours", () => {
  test("finds the gigs right before and after by date", () => {
    const first = gig("2026-11-01", "A");
    const middle = gig("2026-11-10", "B");
    const last = gig("2026-12-01", "C");

    const found = gigNeighbours([last, first, middle], middle.id);

    expect(found).toStrictEqual({ previous: neighbour(first), next: neighbour(last) });
  });

  test("leaves the missing side empty for the first and the last gig", () => {
    const first = gig("2026-11-01", "A");
    const last = gig("2026-11-10", "B");

    const atFirst = gigNeighbours([first, last], first.id);
    const atLast = gigNeighbours([first, last], last.id);

    expect(atFirst).toStrictEqual({ previous: null, next: neighbour(last) });
    expect(atLast).toStrictEqual({ previous: neighbour(first), next: null });
  });

  test("orders gigs on the same date by title", () => {
    const early = gig("2026-11-10", "Alpha");
    const late = gig("2026-11-10", "Beta");

    const found = gigNeighbours([late, early], early.id);

    expect(found).toStrictEqual({ previous: null, next: neighbour(late) });
  });

  test.for(["requested", "declined", "cancelled"] as const)("skips %s gigs", (status) => {
    const first = gig("2026-11-01", "A");
    const middle = gig("2026-11-10", "B");
    const skipped = gig("2026-11-20", "C", status);
    const last = gig("2026-12-01", "D");

    const found = gigNeighbours([first, middle, skipped, last], middle.id);

    expect(found).toStrictEqual({ previous: neighbour(first), next: neighbour(last) });
  });

  test("keeps the place of a cancelled gig that is open", () => {
    const first = gig("2026-11-01", "A");
    const cancelled = gig("2026-11-10", "B", "cancelled");
    const last = gig("2026-12-01", "C");

    const found = gigNeighbours([first, cancelled, last], cancelled.id);

    expect(found).toStrictEqual({ previous: neighbour(first), next: neighbour(last) });
  });

  test("returns no neighbours for an unknown gig", () => {
    const found = gigNeighbours([gig("2026-11-01", "A")], fakeId("gig"));

    expect(found).toStrictEqual({ previous: null, next: null });
  });
});
