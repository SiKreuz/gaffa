import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { buildGigSummary } from "#lib/testing/fixtures.js";
import { fakeId } from "#lib/testing/ids.js";

import type { GigListQuery } from "./listQuery";
import { gigListView, gigMatches, highlightParts } from "./listView";

const today = "2026-12-04";
const query: GigListQuery = { statuses: ["confirmed"], past: false, q: "" };
const venue = (name: string) => ({ name, city: faker.location.city() });

describe("gigMatches", () => {
  const gig = buildGigSummary({
    title: "Winterwahnsinn",
    venue: { name: "Club Rakete", city: "Leipzig" },
    tour: { id: fakeId("tour"), name: "Frühjahrstour" },
  });

  test.for([
    ["", true],
    ["leip", true],
    ["  RAKETE ", true],
    ["wahnsinn", true],
    ["frühjahr", true],
    ["Dresden", false],
  ] as const)("matches %o: %o", ([needle, expected]) => {
    const found = gigMatches(gig, needle);

    expect(found).toBe(expected);
  });

  test("matches a gig without venue or tour by its title", () => {
    const found = gigMatches(buildGigSummary({ title: "Silvester", venue: null }), "silv");

    expect(found).toBe(true);
  });
});

describe("highlightParts", () => {
  test.for([
    ["Leipzig", "", [{ text: "Leipzig", hit: false }]],
    [
      "Leipzig",
      " ZIG",
      [
        { text: "Leip", hit: false },
        { text: "zig", hit: true },
      ],
    ],
    [
      "Anna an",
      "an",
      [
        { text: "An", hit: true },
        { text: "na ", hit: false },
        { text: "an", hit: true },
      ],
    ],
  ] as const)("splits %o by %o", ([text, needle, expected]) => {
    const parts = highlightParts(text, needle);

    expect(parts).toStrictEqual(expected);
  });

  test("marks nothing when lower-casing changes the text's length", () => {
    const parts = highlightParts("İzmir", "zmir");

    expect(parts).toStrictEqual([{ text: "İzmir", hit: false }]);
  });
});

describe("gigListView", () => {
  const soon = buildGigSummary({ date: "2026-12-11", venue: venue("Club Rakete") });
  const offer = buildGigSummary({
    date: "2026-12-31",
    status: "pending",
    venue: venue("Rakete Halle"),
  });
  const played = buildGigSummary({ date: "2025-12-13", venue: venue("Club Rakete") });
  const older = buildGigSummary({ date: "2024-12-20", venue: venue(faker.company.name()) });
  const gigs = [older, played, soon, offer];

  test("shows the upcoming gigs with the chosen statuses and the next one", () => {
    const view = gigListView(gigs, query, today);

    expect(view).toMatchObject({
      shown: [soon],
      next: soon,
      tabs: { upcoming: 1, past: 2 },
      counts: { confirmed: 1, pending: 1 },
      otherStatuses: 0,
    });
  });

  test("shows past gigs newest first with their years", () => {
    const view = gigListView(gigs, { ...query, past: true }, today);

    expect(view).toMatchObject({
      shown: [played, older],
      next: undefined,
      years: ["2025", "2024"],
    });
  });

  test("narrows everything to the gigs that match the search", () => {
    const view = gigListView(gigs, { ...query, q: "rakete" }, today);

    expect(view).toMatchObject({
      shown: [soon],
      next: undefined,
      tabs: { upcoming: 1, past: 1 },
      counts: { confirmed: 1, pending: 1 },
      otherStatuses: 1,
    });
  });

  test("counts no other statuses without a search", () => {
    const view = gigListView(gigs, { ...query, statuses: ["pending"] }, today);

    expect(view.otherStatuses).toBe(0);
  });
});
