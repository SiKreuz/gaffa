import { describe, expect, test } from "vitest";

import { gigListSearch, parseGigListQuery } from "./listQuery";
import type { GigListQuery } from "./listQuery";

const defaults: GigListQuery = { status: null, view: "list", month: null, past: false };

describe("parseGigListQuery", () => {
  test("falls back to the defaults for an empty query", () => {
    const query = parseGigListQuery(new URLSearchParams());

    expect(query).toStrictEqual(defaults);
  });

  test("reads every param", () => {
    const query = parseGigListQuery(
      new URLSearchParams("status=pending&view=calendar&month=2026-11&past=1"),
    );

    expect(query).toStrictEqual({
      status: "pending",
      view: "calendar",
      month: "2026-11",
      past: true,
    });
  });

  test("drops invalid values", () => {
    const query = parseGigListQuery(new URLSearchParams("status=maybe&view=grid&month=2026-13"));

    expect(query).toStrictEqual(defaults);
  });
});

describe("gigListSearch", () => {
  test.for<[string, Partial<GigListQuery>, string]>([
    ["nothing for the defaults", {}, ""],
    ["the status", { status: "confirmed" }, "?status=confirmed"],
    ["the calendar view", { view: "calendar" }, "?view=calendar"],
    [
      "the month in calendar view",
      { status: "pending", view: "calendar", month: "2026-11" },
      "?status=pending&view=calendar&month=2026-11",
    ],
    ["no month in list view", { month: "2026-11" }, ""],
    ["past gigs in list view", { status: "pending", past: true }, "?status=pending&past=1"],
    ["no past gigs in calendar view", { view: "calendar", past: true }, "?view=calendar"],
  ])("writes %s", ([, patch, expected]) => {
    const search = gigListSearch({ ...defaults, ...patch });

    expect(search).toBe(expected);
  });
});
