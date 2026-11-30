import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { userChangeInputSchema } from "./user.schema";

describe("userChangeInputSchema", () => {
  test.for<[Record<string, string>, { crew: boolean; roles: string[] }]>([
    [{}, { crew: false, roles: [] }],
    [
      { booking: "on", finance: "on" },
      { crew: false, roles: ["booking", "finance"] },
    ],
    [
      { admin: "on", logistics: "on" },
      { crew: false, roles: ["logistics", "admin"] },
    ],
    [
      { crew: "on", booking: "on" },
      { crew: true, roles: [] },
    ],
  ])("parses %o", ([fields, data]) => {
    const id = fakeId("user");

    const result = parseForm(userChangeInputSchema, formData({ id, ...fields }));

    expect(result).toStrictEqual({ success: true, data: { id, ...data } });
  });

  test("rejects a blank id", () => {
    const result = parseForm(userChangeInputSchema, formData({ id: " " }));

    expect(result.success).toBe(false);
  });
});
