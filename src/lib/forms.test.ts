import { describe, expect, test } from "vitest";
import { z } from "zod";

import { formData } from "#lib/testing/formData.js";

import {
  checkbox,
  failure,
  integer,
  jsonList,
  number,
  parseForm,
  sectionErrors,
  text,
  time,
} from "./forms";

const sampleSchema = z.object({
  price: number,
  count: integer,
  start: time,
  note: text(10),
  done: checkbox,
  tags: jsonList(z.string()),
});

describe("parseForm", () => {
  test("parses decimal commas, empty fields, checkboxes and JSON lists", () => {
    const result = parseForm(
      sampleSchema,
      formData({ price: "12,50", count: "", note: " hi ", done: "on", tags: '["a","b"]' }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { price: 12.5, count: null, start: "", note: "hi", done: true, tags: ["a", "b"] },
    });
  });

  test("reports the first error per field together with the posted values", () => {
    const values = { price: "abc", count: "1,5", start: "25:00", note: "x".repeat(11) };

    const result = parseForm(sampleSchema, formData(values));

    expect(result).toMatchObject({
      success: false,
      errors: {
        price: "invalidNumber",
        count: "wholeNumber",
        start: "invalidTime",
      },
      values,
    });
  });

  test("rejects negative numbers", () => {
    const result = parseForm(sampleSchema, formData({ price: "-1" }));

    expect(result).toMatchObject({ success: false, errors: { price: "notNegative" } });
  });
});

describe("form failures", () => {
  test("puts a message that belongs to no field under _", () => {
    const message = "Es konnte keine Route berechnet werden.";

    const result = failure(message, "travel");

    expect(result).toStrictEqual({ section: "travel", errors: { _: message }, values: {} });
  });
});

describe("sectionErrors", () => {
  const errors = { price: "invalidNumber" };

  test.for([
    { form: { section: "deal", errors, values: {} }, section: "deal", expected: errors },
    { form: { section: "tech", errors, values: {} }, section: "deal", expected: {} },
    { form: { section: "deal", success: true }, section: "deal", expected: {} },
    { form: null, section: "deal", expected: {} },
  ])("returns the errors of $section for $form", ({ form, section, expected }) => {
    const result = sectionErrors(form, section);

    expect(result).toStrictEqual(expected);
  });
});
