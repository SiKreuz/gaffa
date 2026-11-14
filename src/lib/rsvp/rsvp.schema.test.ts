import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { memberRsvpInputSchema, rsvpInputSchema } from "./rsvp.schema";

describe("rsvpInputSchema", () => {
  test.for(["yes", "no"] as const)("accepts %s", (answer) => {
    const result = parseForm(rsvpInputSchema, formData({ answer }));

    expect(result).toStrictEqual({ success: true, data: { answer } });
  });

  test("rejects an unknown answer", () => {
    const result = parseForm(rsvpInputSchema, formData({ answer: "maybe" }));

    expect(result).toMatchObject({ success: false });
  });
});

describe("memberRsvpInputSchema", () => {
  test.for(["yes", "no", "open"] as const)("accepts %s", (answer) => {
    const result = parseForm(memberRsvpInputSchema, formData({ answer }));

    expect(result).toStrictEqual({ success: true, data: { answer } });
  });

  test("rejects an unknown answer", () => {
    const result = parseForm(memberRsvpInputSchema, formData({ answer: "maybe" }));

    expect(result).toMatchObject({ success: false });
  });
});
