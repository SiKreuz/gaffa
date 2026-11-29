import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { ledgerEntryInputSchema } from "./finance.schema";

const posted = (overrides: Record<string, string>) =>
  formData({
    direction: "expense",
    category: "travel",
    amount: "96,40",
    date: "2026-11-14",
    note: "",
    ...overrides,
  });

describe("ledgerEntryInputSchema", () => {
  test("reads an amount with a decimal comma and keeps the note", () => {
    const note = faker.lorem.words(3);

    const result = parseForm(ledgerEntryInputSchema, posted({ note }));

    expect(result).toStrictEqual({
      success: true,
      data: {
        direction: "expense",
        category: "travel",
        amount: 96.4,
        date: "2026-11-14",
        note,
      },
    });
  });

  test.for([
    ["", "amountRequired"],
    ["0", "amountRequired"],
    ["0,00", "amountRequired"],
    ["-5", "notNegative"],
    ["12,345", "atMostCents"],
    ["zwölf", "invalidNumber"],
    ["1e-9", "invalidNumber"],
    ["1e30", "invalidNumber"],
    ["0x10", "invalidNumber"],
    ["0,004", "atMostCents"],
    ["1000000,01", "amountTooLarge"],
  ] as const)("refuses the amount %o with %s", ([amount, message]) => {
    const result = parseForm(ledgerEntryInputSchema, posted({ amount }));

    expect(result).toMatchObject({ success: false, errors: { amount: message } });
  });

  test.for(["0,01", "1234.56", "0.1", "19,99", "1000000"])("accepts the amount %s", (amount) => {
    const result = parseForm(ledgerEntryInputSchema, posted({ amount }));

    expect(result.success).toBe(true);
  });

  test("refuses an unknown category and a missing date", () => {
    const result = parseForm(ledgerEntryInputSchema, posted({ category: "beer", date: "" }));

    expect(result).toMatchObject({ success: false, errors: { date: "dateRequired" } });
    expect(result).toHaveProperty("errors.category");
  });
});
