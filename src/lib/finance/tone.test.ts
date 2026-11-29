import { describe, expect, test } from "vitest";

import { amountTone } from "./tone";

describe("amountTone", () => {
  test.for([
    [12.5, "text-success"],
    [-0.01, "text-danger"],
    [0, ""],
    [null, ""],
  ] as const)("colours %o as %o", ([amount, tone]) => {
    expect(amountTone(amount)).toBe(tone);
  });
});
