import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { userChangeInputSchema } from "./user.schema";

describe("userChangeInputSchema", () => {
  test.for([
    [{ role: "editor" }, { role: "editor" }],
    [{ active: "0" }, { active: false }],
    [{ active: "1" }, { active: true }],
    [{}, {}],
  ] as const)("parses %o", ([fields, data]) => {
    const id = faker.string.uuid();

    const result = parseForm(userChangeInputSchema, formData({ id, ...fields }));

    expect(result).toStrictEqual({ success: true, data: { id, ...data } });
  });

  test.for<Record<string, string>>([{ role: "chef" }, { active: "ja" }])("rejects %o", (fields) => {
    const result = parseForm(
      userChangeInputSchema,
      formData({ id: faker.string.uuid(), ...fields }),
    );

    expect(result.success).toBe(false);
  });

  test("rejects a blank id", () => {
    const result = parseForm(userChangeInputSchema, formData({ id: " " }));

    expect(result.success).toBe(false);
  });
});
