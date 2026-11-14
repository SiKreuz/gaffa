import { describe, expect, test } from "vitest";

import { displayStatus } from "./status";

describe("displayStatus", () => {
  const today = "2027-05-10";
  const past = "2027-05-09";

  test.for([
    { status: "pending", date: past, invoiceStatus: "paid", expected: "pending" },
    { status: "confirmed", date: today, invoiceStatus: "paid", expected: "confirmed" },
    { status: "confirmed", date: past, invoiceStatus: "open", expected: "played" },
    { status: "confirmed", date: past, invoiceStatus: "invoiced", expected: "played" },
    { status: "confirmed", date: past, invoiceStatus: "paid", expected: "settled" },
    { status: "declined", date: past, invoiceStatus: "paid", expected: "declined" },
    { status: "cancelled", date: past, invoiceStatus: "paid", expected: "cancelled" },
  ] as const)(
    "shows a $status gig on $date with a $invoiceStatus invoice as $expected",
    ({ status, date, invoiceStatus, expected }) => {
      const shown = displayStatus({ status, date, invoiceStatus }, today);

      expect(shown).toBe(expected);
    },
  );
});
