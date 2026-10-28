import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { contactInputSchema } from "./contact.schema";

describe("contactInputSchema", () => {
  test("trims text and fills empty fields", () => {
    const name = faker.person.fullName();
    const email = faker.internet.email();

    const result = parseForm(
      contactInputSchema,
      formData({ name: ` ${name} `, email: `${email} ` }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { name, company: "", phone: "", email, notes: "" },
    });
  });

  test("requires a name", () => {
    const result = parseForm(contactInputSchema, formData({ name: "" }));

    expect(result).toMatchObject({ success: false, errors: { name: "Bitte einen Namen angeben" } });
  });
});
