import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { closeRequestInputSchema, confirmInputSchema, venueYesInputSchema } from "./booking.schema";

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

describe("venueYesInputSchema", () => {
  test("reads the next step and the options to withdraw", () => {
    const withdraw = [fakeId("gig"), fakeId("gig")];

    const result = parseForm(
      venueYesInputSchema,
      formData({ next: "offer", withdraw: JSON.stringify(withdraw) }),
    );

    expect(result).toStrictEqual({ success: true, data: { next: "offer", days: [], withdraw } });
  });

  test("reads the chosen festival days", () => {
    const result = parseForm(
      venueYesInputSchema,
      formData({ next: "offer", days: JSON.stringify(["2027-06-11", "2027-06-12"]) }),
    );

    expect(result).toMatchObject({ success: true, data: { days: ["2027-06-11", "2027-06-12"] } });
  });

  test("withdraws nothing when the list is missing", () => {
    const result = parseForm(venueYesInputSchema, formData({ next: "confirm" }));

    expect(result).toStrictEqual({
      success: true,
      data: { next: "confirm", days: [], withdraw: [] },
    });
  });

  test.for([
    { next: "pending", withdraw: "[]" },
    { next: "confirm", withdraw: JSON.stringify(["not-an-id"]) },
  ])("rejects next $next with withdraw $withdraw", ({ next, withdraw }) => {
    const result = parseForm(venueYesInputSchema, formData({ next, withdraw }));

    expect(result.success).toBe(false);
  });
});

describe("confirmInputSchema", () => {
  test("reads a confirmation without a withdraw list", () => {
    const result = parseForm(confirmInputSchema, formData({ reason: "" }));

    expect(result).toStrictEqual({ success: true, data: { reason: "", withdraw: [] } });
  });

  test("reads the options to withdraw", () => {
    const withdraw = [fakeId("gig")];

    const result = parseForm(confirmInputSchema, formData({ withdraw: JSON.stringify(withdraw) }));

    expect(result).toStrictEqual({ success: true, data: { reason: "", withdraw } });
  });
});
