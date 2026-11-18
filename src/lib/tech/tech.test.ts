import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";

import { crewWith } from "./tech";

describe("crewWith", () => {
  const anna = buildMember({ name: "Anna" });
  const zora = buildMember({ name: "Zora" });

  test("lists the crew when nobody is assigned", () => {
    const engineers = crewWith([anna, zora], null);

    expect(engineers).toStrictEqual([anna, zora]);
  });

  test("keeps the assigned engineer once", () => {
    const engineers = crewWith([anna, zora], zora);

    expect(engineers).toStrictEqual([anna, zora]);
  });

  test("adds an assigned engineer who is no longer crew, sorted by name", () => {
    const former = buildMember({ name: "Max" });

    const engineers = crewWith([anna, zora], former);

    expect(engineers).toStrictEqual([anna, former, zora]);
  });
});
