import { describe, expect, test } from "vitest";

import { buildMember } from "#lib/testing/fixtures.js";

import { withSoundEngineers } from "./tech";

describe("withSoundEngineers", () => {
  const anna = buildMember({ name: "Anna" });
  const zora = buildMember({ name: "Zora" });

  test("lists the crew when nobody is assigned", () => {
    const engineers = withSoundEngineers([anna, zora], []);

    expect(engineers).toStrictEqual([anna, zora]);
  });

  test("keeps the assigned engineer once", () => {
    const engineers = withSoundEngineers([anna, zora], [zora]);

    expect(engineers).toStrictEqual([anna, zora]);
  });

  test("adds an assigned engineer who is no longer crew, sorted by name", () => {
    const former = buildMember({ name: "Max" });

    const engineers = withSoundEngineers([anna, zora], [former, zora]);

    expect(engineers).toStrictEqual([anna, former, zora]);
  });
});
