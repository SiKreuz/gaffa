import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { contactInputSchema } from "./contact.schema";

describe("contactInputSchema", () => {
  test("trims text and fills empty fields", () => {
    const result = parseForm(
      contactInputSchema,
      formData({ name: " Kim ", email: "kim@example.org " }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { name: "Kim", company: "", phone: "", email: "kim@example.org", notes: "" },
    });
  });

  test("requires a name", () => {
    const result = parseForm(contactInputSchema, formData({ name: "" }));

    expect(result).toMatchObject({ success: false, errors: { name: "Bitte einen Namen angeben" } });
  });
});
