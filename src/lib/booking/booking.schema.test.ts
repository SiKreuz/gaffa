import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { closeRequestInputSchema } from "./booking.schema";

describe("closeRequestInputSchema", () => {
  test.for([
    { outcome: "withdrawn", note: "  Anderer Termin  ", expected: "Anderer Termin" },
    { outcome: "noAnswer", note: "", expected: "" },
  ] as const)("reads the outcome $outcome with note $expected", ({ outcome, note, expected }) => {
    const result = parseForm(closeRequestInputSchema, formData({ outcome, note }));

    expect(result).toStrictEqual({ success: true, data: { outcome, note: expected } });
  });

  test("rejects a missing outcome", () => {
    const result = parseForm(closeRequestInputSchema, formData({ note: "" }));

    expect(result.success).toBe(false);
  });

  test("rejects an unknown outcome", () => {
    const result = parseForm(closeRequestInputSchema, formData({ outcome: "cancelled" }));

    expect(result.success).toBe(false);
  });
});
