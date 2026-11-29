import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { userChangeInputSchema } from "./user.schema";

describe("userChangeInputSchema", () => {
  test.for([
    [{ role: "editor" }, { role: "editor" }],
    [{ role: "admin" }, { role: "admin" }],
  ] as const)("parses %o", ([fields, data]) => {
    const id = fakeId("user");

    const result = parseForm(userChangeInputSchema, formData({ id, ...fields }));

    expect(result).toStrictEqual({ success: true, data: { id, ...data } });
  });

  test.for<Record<string, string>>([{ role: "chef" }, {}])("rejects %o", (fields) => {
    const result = parseForm(userChangeInputSchema, formData({ id: fakeId("user"), ...fields }));

    expect(result.success).toBe(false);
  });

  test("rejects a blank id", () => {
    const result = parseForm(userChangeInputSchema, formData({ id: " ", role: "editor" }));

    expect(result.success).toBe(false);
  });
});
