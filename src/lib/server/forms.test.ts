import { describe, expect, test } from "vitest";

import { formData } from "#lib/testing/formData.js";

import { invalid, message, postedId } from "./forms";

describe("invalid", () => {
  test("translates the field errors and keeps the posted values under the section", () => {
    const parsed = { errors: { price: "invalidNumber" }, values: { price: "abc" } };

    const result = invalid(parsed, "deal", "en");

    expect(result).toStrictEqual({
      section: "deal",
      errors: { price: "Not a valid number" },
      values: { price: "abc" },
    });
  });

  test("leaves out the section when a page has a single form", () => {
    const parsed = { errors: { name: "nameRequired" }, values: { name: "" } };

    const result = invalid(parsed, undefined, "de");

    expect(result).toStrictEqual({
      errors: { name: "Bitte einen Namen angeben" },
      values: { name: "" },
    });
  });

  test("shows a generic message for an error without a message id", () => {
    const parsed = { errors: { kind: "Invalid option" }, values: {} };

    const result = invalid(parsed, undefined, "de");

    expect(result.errors).toStrictEqual({ kind: "Ungültige Eingabe" });
  });
});

describe("message", () => {
  test.for([
    ["de", "Es konnte keine Route berechnet werden."],
    ["en", "No route could be calculated."],
  ] as const)("translates an error into %s", ([locale, expected]) => {
    expect(message("noRoute", locale)).toBe(expected);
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
      expect(() => postedId(formData(values), "id", "de")).toThrow(
        expect.objectContaining({ status: 400 }),
      );
    },
  );
});
