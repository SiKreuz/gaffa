import { describe, expect, test } from "vitest";

import { buildShare } from "#lib/testing/financeFixtures.js";

import { payoutTakesBack } from "./finance";

const at = new Date("2026-11-20T10:00:00Z");

describe("payoutTakesBack", () => {
  test.for([
    ["an open share", null, false, false],
    ["a share paid without an invoice", at, false, true],
    ["a share paid through an invoice", at, true, false],
    ["an open share on an invoice", null, true, false],
  ] as const)("takes back %s: %s", ([, paidAt, invoiced, expected]) => {
    expect(payoutTakesBack(buildShare({ paidAt, invoiced }))).toBe(expected);
  });
});
