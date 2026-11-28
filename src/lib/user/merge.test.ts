import { describe, expect, test } from "vitest";

import { buildUser } from "#lib/testing/userFixtures.js";

import { becomesCrew, mergeTargets } from "./merge";

describe("mergeTargets", () => {
  test("offers only active accounts that have a login", () => {
    const account = buildUser();
    const users = [
      account,
      buildUser({ hasAccount: false, role: "crew" }),
      buildUser({ deleted: true }),
    ];

    const targets = mergeTargets(users);

    expect(targets).toStrictEqual([account]);
  });
});

describe("becomesCrew", () => {
  test.for([
    ["viewer", true],
    ["crew", false],
    ["editor", false],
    ["admin", false],
  ] as const)("%s → %s", ([role, expected]) => {
    expect(becomesCrew(buildUser({ role }))).toBe(expected);
  });
});
