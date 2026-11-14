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
      formData({ name: ` ${name} `, email: `${email} `, roles: JSON.stringify(["booker"]) }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { name, phone: "", email, notes: "", roles: ["booker"] },
    });
  });

  test("requires a name", () => {
    const result = parseForm(contactInputSchema, formData({ name: "" }));

    expect(result).toMatchObject({ success: false, errors: { name: "nameRequired" } });
  });
});

describe("roles", () => {
  const schema = z.object({ roles });

  test("drops repeated roles", () => {
    const result = parseForm(
      schema,
      formData({ roles: JSON.stringify(["booker", "tech", "booker"]) }),
    );

    expect(result).toStrictEqual({ success: true, data: { roles: ["booker", "tech"] } });
  });

  test("drops roles outside the fixed set", () => {
    const result = parseForm(schema, formData({ roles: JSON.stringify(["tech", "Merch", 1]) }));

    expect(result).toStrictEqual({ success: true, data: { roles: ["tech"] } });
  });

  test("falls back to no roles when nothing is posted", () => {
    const result = parseForm(schema, formData({}));

    expect(result).toStrictEqual({ success: true, data: { roles: [] } });
  });
});
