import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { userChangeInputSchema } from "./user.schema";

describe("userChangeInputSchema", () => {
  test.for([
    [
      { id: "u1", role: "editor" },
      { id: "u1", role: "editor" },
    ],
    [
      { id: "u1", active: "0" },
      { id: "u1", active: false },
    ],
    [
      { id: "u1", active: "1" },
      { id: "u1", active: true },
    ],
    [{ id: "u1" }, { id: "u1" }],
  ] as const)("parses %o", ([fields, data]) => {
    const result = parseForm(userChangeInputSchema, formData(fields));

    expect(result).toStrictEqual({ success: true, data });
  });

  test.for<Record<string, string>>([
    { id: "u1", role: "chef" },
    { id: "u1", active: "ja" },
    { id: " " },
  ])("rejects %o", (fields) => {
    const result = parseForm(userChangeInputSchema, formData(fields));

    expect(result.success).toBe(false);
  });
});
