import { faker } from "@faker-js/faker/locale/en";
import { assert, describe, expect, test } from "vitest";
import { z } from "zod";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { assignOwnerInputSchema, contactInputSchema, roles } from "./contact.schema";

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

describe("assignOwnerInputSchema", () => {
  test("parses the owner kind and id", () => {
    const ownerId = fakeId("act");

    const result = parseForm(assignOwnerInputSchema, formData({ kind: "act", ownerId }));

    expect(result).toStrictEqual({ success: true, data: { kind: "act", id: ownerId } });
  });

  test("asks for an owner when none was picked", () => {
    const result = parseForm(assignOwnerInputSchema, formData({ kind: "venue", ownerId: "" }));

    expect(result).toMatchObject({ success: false, errors: { ownerId: "ownerRequired" } });
  });

  test("reports an owner id that is no id on the owner field", () => {
    const result = parseForm(
      assignOwnerInputSchema,
      formData({ kind: "venue", ownerId: "Molotow" }),
    );

    assert(!result.success);

    expect(Object.keys(result.errors)).toStrictEqual(["ownerId"]);
  });
});
