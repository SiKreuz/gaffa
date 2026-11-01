import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { checklistTemplateInputSchema } from "./checklist.schema";

const items = (rows: object[]) => formData({ items: JSON.stringify(rows) });

describe("checklistTemplateInputSchema", () => {
  test("turns amount and unit into a due offset", () => {
    const label = faker.lorem.words();

    const result = parseForm(
      checklistTemplateInputSchema,
      items([{ label, amount: 4, unit: "weeksBefore", check: "travel" }]),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { items: [{ label, dueOffsetDays: -28, check: "travel" }] },
    });
  });

  test("keeps items without a due date or check", () => {
    const label = faker.lorem.words();

    const result = parseForm(
      checklistTemplateInputSchema,
      items([{ label, amount: null, unit: "none", check: null }]),
    );

    expect(result).toMatchObject({
      success: true,
      data: { items: [{ label, dueOffsetDays: null, check: null }] },
    });
  });

  test("requires a label", () => {
    const result = parseForm(
      checklistTemplateInputSchema,
      items([{ label: " ", amount: null, unit: "none", check: null }]),
    );

    expect(result).toMatchObject({ success: false, errors: { items: "Aufgabe fehlt" } });
  });

  test("requires an amount for a due date before or after the gig", () => {
    const result = parseForm(
      checklistTemplateInputSchema,
      items([{ label: faker.lorem.words(), amount: null, unit: "daysBefore", check: null }]),
    );

    expect(result).toMatchObject({ success: false, errors: { items: "Anzahl fehlt" } });
  });

  test("rejects a check used twice", () => {
    const row = { amount: null, unit: "none", check: "gema" };

    const result = parseForm(
      checklistTemplateInputSchema,
      items([
        { ...row, label: faker.lorem.words() },
        { ...row, label: faker.lorem.words() },
      ]),
    );

    expect(result).toMatchObject({
      success: false,
      errors: { items: "Jede Prüfung darf nur einmal vorkommen" },
    });
  });
});
