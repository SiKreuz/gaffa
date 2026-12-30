import { describe, expect, test } from "vitest";

import { countable } from "./countable";

describe("countable", () => {
  test.for([
    { value: null, expected: null },
    { value: 0, expected: 0 },
    { value: -249.5, expected: -249.5 },
    { value: 1e12, expected: 1e12 },
    { value: 1e15, expected: null },
    { value: -1e308, expected: null },
    { value: Number.POSITIVE_INFINITY, expected: null },
    { value: Number.NaN, expected: null },
  ])("turns $value into $expected", ({ value, expected }) => {
    const result = countable(value);

    expect(result).toBe(expected);
  });
});
