import { describe, expect, test } from "vitest";

import { gigStatuses } from "#lib/enums.js";
import type { GigStatus } from "#lib/enums.js";

import { gigListSearch, parseGigListQuery, toggleStatus } from "./listQuery";
import type { GigListQuery } from "./listQuery";

const defaults: GigListQuery = { statuses: ["confirmed"], past: false };

describe("parseGigListQuery", () => {
  test("falls back to the defaults for an empty query", () => {
    const query = parseGigListQuery(new URLSearchParams());

    expect(query).toStrictEqual(defaults);
  });

  test("reads every param", () => {
    const query = parseGigListQuery(new URLSearchParams("status=pending,confirmed&past=1"));

    expect(query).toStrictEqual({ statuses: ["pending", "confirmed"], past: true });
  });

  test("reads a single status from an older link", () => {
    const query = parseGigListQuery(new URLSearchParams("status=declined"));

    expect(query.statuses).toStrictEqual(["declined"]);
  });

  test("drops invalid and repeated statuses", () => {
    const query = parseGigListQuery(new URLSearchParams("status=maybe,pending,pending"));

    expect(query.statuses).toStrictEqual(["pending"]);
  });

  test("falls back to confirmed when no status is valid", () => {
    const query = parseGigListQuery(new URLSearchParams("status=maybe&view=calendar"));

    expect(query).toStrictEqual(defaults);
  });
});

describe("gigListSearch", () => {
  test.for<[string, Partial<GigListQuery>, string]>([
    ["nothing for the defaults", {}, ""],
    ["one other status", { statuses: ["pending"] }, "?status=pending"],
    [
      "several statuses in their usual order",
      { statuses: ["confirmed", "requested"] },
      "?status=requested%2Cconfirmed",
    ],
    ["past gigs", { statuses: ["pending"], past: true }, "?status=pending&past=1"],
    ["only the tab for the default statuses", { past: true }, "?past=1"],
  ])("writes %s", ([, patch, expected]) => {
    const search = gigListSearch({ ...defaults, ...patch });

    expect(search).toBe(expected);
  });
});

describe("toggleStatus", () => {
  const all = [...gigStatuses];

  test.for<[string, GigStatus[], GigStatus | "all", GigStatus[]]>([
    ["adds a status in its usual order", ["confirmed"], "pending", ["pending", "confirmed"]],
    ["removes a selected status", ["confirmed", "pending"], "confirmed", ["pending"]],
    ["falls back to confirmed for the last one", ["pending"], "pending", ["confirmed"]],
    ["selects every status for all", ["confirmed"], "all", all],
    [
      "selects every status when the last missing one is added",
      ["requested", "pending", "confirmed", "cancelled"],
      "declined",
      all,
    ],
    ["resets to confirmed when all were selected", all, "all", ["confirmed"]],
  ])("%s", ([, statuses, toggled, expected]) => {
    const next = toggleStatus(statuses, toggled);

    expect(next).toStrictEqual(expected);
  });
});
