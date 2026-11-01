import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import {
  checklistInputSchema,
  checklistItemInputSchema,
  checklistTemplateInputSchema,
  toggleChecklistItemInputSchema,
} from "./checklist.schema";

const items = (rows: object[]) => formData({ items: JSON.stringify(rows) });

describe("checklistInputSchema", () => {
  test("keeps the id and turns the due choice into an offset", () => {
    const id = faker.string.uuid();
    const label = faker.lorem.words();

    const result = parseForm(
      checklistInputSchema,
      items([{ id, label, amount: 2, unit: "daysAfter" }]),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { items: [{ id, label, dueOffsetDays: 2 }] },
    });
  });

  test("rejects an item without an id", () => {
    const result = parseForm(
      checklistInputSchema,
      items([{ id: "", label: faker.lorem.words(), amount: null, unit: "none" }]),
    );

    expect(result).toMatchObject({ success: false, errors: { items: "Ungültige Aufgabe" } });
  });
});

describe("checklistItemInputSchema", () => {
  test.for([
    { due: "weekBefore", expected: -7 },
    { due: "threeDaysBefore", expected: -3 },
    { due: "dayBefore", expected: -1 },
    { due: "gigDay", expected: 0 },
    { due: "threeDaysAfter", expected: 3 },
    { due: "none", expected: null },
  ])("turns the due choice $due into $expected", ({ due, expected }) => {
    const label = faker.lorem.words();

    const result = parseForm(checklistItemInputSchema, formData({ label, due }));

    expect(result).toStrictEqual({ success: true, data: { label, dueOffsetDays: expected } });
  });

  test("requires a label", () => {
    const result = parseForm(checklistItemInputSchema, formData({ label: "", due: "none" }));

    expect(result).toMatchObject({
      success: false,
      errors: { label: "Bitte eine Aufgabe angeben" },
    });
  });
});

describe("toggleChecklistItemInputSchema", () => {
  test.for([
    { done: "on", expected: true },
    { done: "", expected: false },
  ])("reads the target state $done as $expected", ({ done, expected }) => {
    const result = parseForm(toggleChecklistItemInputSchema, formData({ done }));

    expect(result).toStrictEqual({ success: true, data: { done: expected } });
  });
});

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
