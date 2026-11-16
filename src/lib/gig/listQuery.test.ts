import { describe, expect, test } from "vitest";

import { gigListSearch, parseGigListQuery } from "./listQuery";
import type { GigListQuery } from "./listQuery";

const defaults: GigListQuery = { status: null, past: false };

describe("parseGigListQuery", () => {
  test("falls back to the defaults for an empty query", () => {
    const query = parseGigListQuery(new URLSearchParams());

    expect(query).toStrictEqual(defaults);
  });

  test("reads every param", () => {
    const query = parseGigListQuery(new URLSearchParams("status=pending&past=1"));

    expect(query).toStrictEqual({ status: "pending", past: true });
  });

  test("drops invalid values", () => {
    const query = parseGigListQuery(new URLSearchParams("status=maybe&view=calendar"));

    expect(query).toStrictEqual(defaults);
  });
});

describe("gigListSearch", () => {
  test.for<[string, Partial<GigListQuery>, string]>([
    ["nothing for the defaults", {}, ""],
    ["the status", { status: "confirmed" }, "?status=confirmed"],
    ["past gigs", { status: "pending", past: true }, "?status=pending&past=1"],
  ])("writes %s", ([, patch, expected]) => {
    const search = gigListSearch({ ...defaults, ...patch });

    expect(search).toBe(expected);
  });
});
