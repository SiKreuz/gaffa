import { describe, expect, test } from "vitest";

import { buildOwnEntry, buildPerson, buildReceipt } from "#lib/testing/financeFixtures.js";

import { lacksReceipt, myExpenseSummary } from "./myExpenses";

const at = new Date("2026-11-20T10:00:00Z");
const lena = buildPerson();
const jonas = buildPerson();
const receipt = buildReceipt();

describe("lacksReceipt", () => {
  test.for([
    ["my open expense without a receipt", "expense", lena, null, null, true],
    ["my expense with a receipt", "expense", lena, receipt, null, false],
    ["my expense the treasurer filed", "expense", lena, null, at, false],
    ["an expense someone else paid", "expense", jonas, null, null, false],
    ["a band-account expense", "expense", null, null, null, false],
    ["cash I hold", "income", lena, null, null, false],
  ] as const)("flags %s: %s", ([, direction, heldBy, withReceipt, filedAt, result]) => {
    const entry = buildOwnEntry({ direction, heldBy, receipt: withReceipt, filedAt });

    expect(lacksReceipt(entry, lena.id)).toBe(result);
  });

  test("asks for none once the books of its gig or tour are closed", () => {
    const entry = buildOwnEntry({ heldBy: lena, booksLocked: true });

    expect(lacksReceipt(entry, lena.id)).toBe(false);
  });
});

describe("myExpenseSummary", () => {
  test("sums what I get back and what I still hand in, and counts missing receipts", () => {
    const summary = myExpenseSummary(
      [
        buildOwnEntry({ direction: "expense", heldBy: lena, amount: 84.2, receipt }),
        buildOwnEntry({ direction: "expense", heldBy: lena, amount: 15.8, receipt: null }),
        buildOwnEntry({
          direction: "expense",
          heldBy: lena,
          amount: 40,
          settledAt: at,
          receipt,
        }),
        buildOwnEntry({ direction: "expense", heldBy: null, amount: 30, receipt: null }),
        buildOwnEntry({ direction: "income", heldBy: lena, amount: 50, receipt }),
        buildOwnEntry({ direction: "income", heldBy: lena, amount: 20, settledAt: at, receipt }),
      ],
      lena.id,
    );

    expect(summary).toStrictEqual({ owedBack: 100, handIn: 50, missingReceipts: 1 });
  });
});
