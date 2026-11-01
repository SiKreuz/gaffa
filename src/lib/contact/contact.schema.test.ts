import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";
import { z } from "zod";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { contactInputSchema, roles } from "./contact.schema";

describe("contactInputSchema", () => {
  test("trims text and fills empty fields", () => {
    const name = faker.person.fullName();
    const email = faker.internet.email();

    const result = parseForm(
      contactInputSchema,
      formData({ name: ` ${name} `, email: `${email} `, roles: JSON.stringify(["Booker"]) }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { name, company: "", phone: "", email, notes: "", roles: ["Booker"] },
    });
  });

  test("requires a name", () => {
    const result = parseForm(contactInputSchema, formData({ name: "" }));

    expect(result).toMatchObject({ success: false, errors: { name: "Bitte einen Namen angeben" } });
  });
});

describe("roles", () => {
  const schema = z.object({ roles });

  test("trims roles and drops empty and repeated ones", () => {
    const result = parseForm(
      schema,
      formData({ roles: JSON.stringify([" Booker ", "", "Technik", "Booker"]) }),
    );

    expect(result).toStrictEqual({ success: true, data: { roles: ["Booker", "Technik"] } });
  });

  test("falls back to no roles when nothing is posted", () => {
    const result = parseForm(schema, formData({}));

    expect(result).toStrictEqual({ success: true, data: { roles: [] } });
  });
});
