import { faker } from "@faker-js/faker";
import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { closeRequestInputSchema, newRequestInputSchema } from "./booking.schema";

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

describe("newRequestInputSchema", () => {
  const venueName = faker.company.name();

  test("reads a request on two dates with the defaults", () => {
    const result = parseForm(
      newRequestInputSchema,
      formData({ venueName, dates: JSON.stringify(["2027-03-14", "2027-03-21"]) }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: {
        venueName,
        contactId: null,
        dates: ["2027-03-14", "2027-03-21"],
        dealType: "fixedFee",
        fee: null,
        followUpWeeks: 2,
        note: "",
      },
    });
  });

  test("reads the contact, deal, a fee with a decimal comma, the weeks and the note", () => {
    const contactId = faker.string.uuid();
    const result = parseForm(
      newRequestInputSchema,
      formData({
        venueName,
        contactId,
        dates: JSON.stringify(["2027-03-14"]),
        dealType: "doorDeal",
        fee: "1500,5",
        followUpWeeks: "4",
        note: "  Per Mail  ",
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { contactId, dealType: "doorDeal", fee: 1500.5, followUpWeeks: 4, note: "Per Mail" },
    });
  });

  test.for([
    {
      field: "venueName",
      values: { venueName: "", dates: '["2027-03-14"]' },
      error: "venueRequired",
    },
    { field: "dates", values: { venueName: "Halle", dates: "[]" }, error: "dateRequired" },
    { field: "dates", values: { venueName: "Halle", dates: '[""]' }, error: "dateRequired" },
    {
      field: "dates",
      values: { venueName: "Halle", dates: '["2027-03-14","2027-03-14"]' },
      error: "duplicateDate",
    },
  ])("rejects $values.dates with $error on $field", ({ field, values, error }) => {
    const result = parseForm(newRequestInputSchema, formData(values));

    assert(!result.success);
    expect(result.errors[field]).toBe(error);
  });

  test("rejects more than 20 dates", () => {
    const dates = Array.from(
      { length: 21 },
      (_, day) => `2027-03-${String(day + 1).padStart(2, "0")}`,
    );

    const result = parseForm(
      newRequestInputSchema,
      formData({ venueName, dates: JSON.stringify(dates) }),
    );

    assert(!result.success);
    expect(result.errors.dates).toBe("tooManyDates");
  });

  test("rejects a follow-up in three weeks", () => {
    const values = { venueName, dates: '["2027-03-14"]', followUpWeeks: "3" };

    const result = parseForm(newRequestInputSchema, formData(values));

    assert(!result.success);
    expect(Object.keys(result.errors)).toStrictEqual(["followUpWeeks"]);
  });
});
