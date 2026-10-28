import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { soundEngineerInputSchema } from "./soundEngineer.schema";

describe("soundEngineerInputSchema", () => {
  test("trims the name and defaults missing contact fields", () => {
    const result = parseForm(
      soundEngineerInputSchema,
      formData({ name: " Kim ", phone: "0171 123456" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { name: "Kim", phone: "0171 123456", email: "" },
    });
  });

  test("requires a name", () => {
    const result = parseForm(soundEngineerInputSchema, formData({ name: "" }));

    expect(result).toMatchObject({
      success: false,
      errors: { name: "Bitte einen Namen angeben" },
    });
  });
});
