import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { soundEngineerInputSchema } from "./soundEngineer.schema";

describe("soundEngineerInputSchema", () => {
  test("trims the name and defaults missing contact fields", () => {
    const name = faker.person.fullName();
    const phone = faker.phone.number();

    const result = parseForm(soundEngineerInputSchema, formData({ name: ` ${name} `, phone }));

    expect(result).toStrictEqual({
      success: true,
      data: { name, phone, email: "" },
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
