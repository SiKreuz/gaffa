import { describe, expect, test } from "vitest";

import { applies } from "./checks";

describe("applies", () => {
  test.for([
    { check: "invoice", dealType: "fixedFee", expected: true },
    { check: "invoice", dealType: "donation", expected: false },
    { check: "invoice", dealType: "doorDeal", expected: true },
    { check: "invoice", dealType: "versus", expected: true },
    { check: "invoice", dealType: "venueRental", expected: false },
    { check: "invoice", dealType: "unpaid", expected: false },
    { check: "rentPaid", dealType: "venueRental", expected: true },
    { check: "rentPaid", dealType: "fixedFee", expected: false },
    { check: "rentPaid", dealType: "donation", expected: false },
    { check: "paid", dealType: "fixedFee", expected: true },
    { check: "paid", dealType: "doorDeal", expected: true },
    { check: "paid", dealType: "versus", expected: true },
    { check: "paid", dealType: "venueRental", expected: false },
    { check: "paid", dealType: "donation", expected: false },
    { check: "paid", dealType: "unpaid", expected: false },
    { check: "gema", dealType: "unpaid", expected: true },
    { check: null, dealType: "unpaid", expected: true },
  ] as const)("shows $check on a $dealType gig: $expected", ({ check, dealType, expected }) => {
    const shown = applies(check, dealType);

    expect(shown).toBe(expected);
  });
});
