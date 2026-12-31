import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { financeSettingsInputSchema } from "./settings.schema";

describe("financeSettingsInputSchema", () => {
  test("falls back to no band cut, no minimum and the engineer after the cut", () => {
    const result = parseForm(financeSettingsInputSchema, formData({}));

    expect(result).toStrictEqual({
      success: true,
      data: { bandCutPercent: 0, engineerMinimum: 0, engineerBeforeCut: false },
    });
  });

  test("reads the engineer paid before the cut", () => {
    const result = parseForm(financeSettingsInputSchema, formData({ engineerBeforeCut: "on" }));

    expect(result).toMatchObject({ success: true, data: { engineerBeforeCut: true } });
  });

  test("parses a percentage and a minimum with a decimal comma", () => {
    const result = parseForm(
      financeSettingsInputSchema,
      formData({ bandCutPercent: "12,5", engineerMinimum: "150,50" }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { bandCutPercent: 12.5, engineerMinimum: 150.5 },
    });
  });

  test("keeps three decimals of the band cut", () => {
    const result = parseForm(financeSettingsInputSchema, formData({ bandCutPercent: "33,333" }));

    expect(result).toMatchObject({ success: true, data: { bandCutPercent: 33.333 } });
  });

  test.for([
    { field: "bandCutPercent", value: "101", message: "atMostHundredPercent" },
    { field: "bandCutPercent", value: "-1", message: "notNegative" },
    { field: "engineerMinimum", value: "-5", message: "notNegative" },
    { field: "engineerMinimum", value: "150,555", message: "thousandsSeparator" },
    { field: "engineerMinimum", value: "1500,555", message: "atMostCents" },
  ])("rejects $value as $field with $message", ({ field, value, message }) => {
    const result = parseForm(financeSettingsInputSchema, formData({ [field]: value }));

    expect(result).toMatchObject({ success: false, errors: { [field]: message } });
  });
});
