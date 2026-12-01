import { describe, expect, test } from "vitest";

import { fakeId } from "#lib/testing/ids.js";

import { suggestedScope } from "./suggestedScope";
import type { OpenGig } from "./suggestedScope";

const today = "2026-12-01";

function gig(date: string, { tourId = null, mine = true }: Partial<OpenGig> = {}): OpenGig {
  return { id: fakeId("gig"), date, tourId, mine };
}

describe("suggested entry scope", () => {
  test("picks a tour that runs today over a gig today", () => {
    const tourId = fakeId("tour");
    const gigs = [gig("2026-12-01"), gig("2026-11-28", { tourId }), gig("2026-12-04", { tourId })];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "tour", tourId });
  });

  test.for([
    ["starts today", "2026-12-01", "2026-12-05"],
    ["ends today", "2026-11-25", "2026-12-01"],
    ["has a day off today", "2026-11-10", "2026-12-10"],
  ] as const)("picks a tour that %s", ([, first, last]) => {
    const tourId = fakeId("tour");
    const gigs = [gig(first, { tourId }), gig(last, { tourId })];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "tour", tourId });
  });

  test("picks a gig today", () => {
    const playing = gig("2026-12-01");
    const gigs = [gig("2026-11-30"), playing, gig("2026-12-02")];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "gig", gigId: playing.id });
  });

  test("picks the gig or tour that ended last within 7 days", () => {
    const tourId = fakeId("tour");
    const recent = gig("2026-11-29");
    const gigs = [gig("2026-11-20", { tourId }), gig("2026-11-27", { tourId }), recent];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "gig", gigId: recent.id });
  });

  test("picks a tour that ended after a gig", () => {
    const tourId = fakeId("tour");
    const gigs = [gig("2026-11-26"), gig("2026-11-24", { tourId }), gig("2026-11-29", { tourId })];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "tour", tourId });
  });

  test("prefers the tour when a gig ended the same day", () => {
    const tourId = fakeId("tour");
    const gigs = [gig("2026-11-28"), gig("2026-11-28", { tourId })];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "tour", tourId });
  });

  test.for([
    ["7 days ago", "2026-11-24", true],
    ["8 days ago", "2026-11-23", false],
  ] as const)("looks back as far as %s", ([, date, found]) => {
    const picked = suggestedScope([gig(date)], today);

    expect(picked !== null).toBe(found);
  });

  test("picks nothing for a gig still to come", () => {
    const picked = suggestedScope([gig("2026-12-02")], today);

    expect(picked).toBeNull();
  });

  test("picks only gigs and tours of one's own", () => {
    const tourId = fakeId("tour");
    const mine = gig("2026-11-26");
    const gigs = [
      mine,
      gig("2026-12-01", { mine: false }),
      gig("2026-11-30", { tourId, mine: false }),
    ];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "gig", gigId: mine.id });
  });

  test("spans a tour over gigs one doesn't mix", () => {
    const tourId = fakeId("tour");
    const gigs = [gig("2026-11-20", { tourId }), gig("2026-12-05", { tourId, mine: false })];

    const picked = suggestedScope(gigs, today);

    expect(picked).toStrictEqual({ kind: "tour", tourId });
  });
});
