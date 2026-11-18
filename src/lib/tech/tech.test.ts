import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";

import { withSoundEngineer } from "./tech";

describe("withSoundEngineer", () => {
  const anna = buildMember({ name: "Anna" });
  const zora = buildMember({ name: "Zora" });

  test("lists the crew when nobody is assigned", () => {
    const engineers = withSoundEngineer([anna, zora], null);

    expect(engineers).toStrictEqual([anna, zora]);
  });

  test("keeps the assigned engineer once", () => {
    const engineers = withSoundEngineer([anna, zora], zora);

    expect(engineers).toStrictEqual([anna, zora]);
  });

  test("adds an assigned engineer who is no longer crew, sorted by name", () => {
    const former = buildMember({ name: "Max" });

    const engineers = withSoundEngineer([anna, zora], former);

    expect(engineers).toStrictEqual([anna, former, zora]);
  });
});
