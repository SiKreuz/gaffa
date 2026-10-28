import { describe, expect, test } from "vitest";
import { z } from "zod";

import { formData } from "#lib/testing/formData.js";

import {
  checkbox,
  failure,
  integer,
  invalid,
  jsonList,
  number,
  parseForm,
  postedId,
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
        price: "Keine gültige Zahl",
        count: "Ganze Zahl angeben",
        start: "Ungültige Uhrzeit",
      },
      values,
    });
  });

  test("rejects negative numbers", () => {
    const result = parseForm(sampleSchema, formData({ price: "-1" }));

    expect(result).toMatchObject({ success: false, errors: { price: "Darf nicht negativ sein" } });
  });
});

describe("form failures", () => {
  test("keeps the field errors and posted values of an invalid form under its section", () => {
    const parsed = { errors: { price: "Keine gültige Zahl" }, values: { price: "abc" } };

    const result = invalid(parsed, "deal");

    expect(result).toStrictEqual({ section: "deal", ...parsed });
  });

  test("leaves out the section when a page has a single form", () => {
    const parsed = { errors: { name: "Bitte einen Namen angeben" }, values: { name: "" } };

    const result = invalid(parsed);

    expect(result).toStrictEqual(parsed);
  });

  test("puts a message that belongs to no field under _", () => {
    const message = "Es konnte keine Route berechnet werden.";

    const result = failure(message, "travel");

    expect(result).toStrictEqual({ section: "travel", errors: { _: message }, values: {} });
  });
});

describe("postedId", () => {
  const id = "0199f3a4-5b6c-7d8e-9f01-23456789abcd";

  test("returns the posted id", () => {
    const result = postedId(formData({ id }));

    expect(result).toBe(id);
  });

  test("reads the id from another field", () => {
    const result = postedId(formData({ contactId: id }), "contactId");

    expect(result).toBe(id);
  });

  test.for<Record<string, string>>([{}, { id: "" }, { id: "not-an-id" }])(
    "answers %o with a 400",
    (values) => {
      expect(() => postedId(formData(values))).toThrow(expect.objectContaining({ status: 400 }));
    },
  );
});

describe("sectionErrors", () => {
  const errors = { price: "Keine gültige Zahl" };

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
