import { faker } from "@faker-js/faker";
import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import {
  closeRequestInputSchema,
  confirmInputSchema,
  newRequestInputSchema,
  venueYesInputSchema,
} from "./booking.schema";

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

type PostedRow = { date: string; venueId?: string };

function rows(...posted: PostedRow[]): string {
  return JSON.stringify(posted);
}

describe("newRequestInputSchema", () => {
  const venueId = faker.string.uuid();
  const actId = faker.string.uuid();

  test("reads a request on two dates with the defaults", () => {
    const result = parseForm(
      newRequestInputSchema,
      formData({ venueId, dates: rows({ date: "2027-03-14" }, { date: "2027-03-21" }) }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: {
        to: "venue",
        title: "",
        venueId,
        actId: null,
        festivalId: null,
        contactId: null,
        dates: [
          { date: "2027-03-14", venueId },
          { date: "2027-03-21", venueId },
        ],
        dealType: "fixedFee",
        fee: null,
        followUpWeeks: 2,
        note: "",
      },
    });
  });

  test("reads the name, contact, deal, a fee with a decimal comma, the weeks and the note", () => {
    const contactId = faker.string.uuid();
    const result = parseForm(
      newRequestInputSchema,
      formData({
        title: "  Kneipenfestival  ",
        venueId,
        contactId,
        dates: rows({ date: "2027-03-14" }),
        dealType: "doorDeal",
        fee: "1500,5",
        followUpWeeks: "4",
        note: "  Per Mail  ",
      }),
    );

    expect(result).toMatchObject({
      success: true,
      data: {
        title: "Kneipenfestival",
        contactId,
        dealType: "doorDeal",
        fee: 1500.5,
        followUpWeeks: 4,
        note: "Per Mail",
      },
    });
  });

  test.for([
    {
      field: "venueId",
      values: { venueId: "", dates: rows({ date: "2027-03-14" }) },
      error: "venueRequired",
    },
    { field: "dates", values: { venueId, dates: "[]" }, error: "dateRequired" },
    { field: "dates", values: { venueId, dates: rows({ date: "" }) }, error: "dateRequired" },
    {
      field: "dates",
      values: { venueId, dates: rows({ date: "2027-03-14" }, { date: "2027-03-14" }) },
      error: "duplicateDate",
    },
  ])("rejects $values.dates with $error on $field", ({ field, values, error }) => {
    const result = parseForm(newRequestInputSchema, formData(values));

    assert(!result.success);
    expect(result.errors[field]).toBe(error);
  });

  test("reads a request to a band without a venue", () => {
    const result = parseForm(
      newRequestInputSchema,
      formData({ to: "act", actId, dates: rows({ date: "2027-03-14" }) }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { to: "act", actId, venueId: null },
    });
  });

  test("drops the band of a request to a venue", () => {
    const result = parseForm(
      newRequestInputSchema,
      formData({ to: "venue", actId, venueId, dates: rows({ date: "2027-03-14" }) }),
    );

    expect(result).toMatchObject({ success: true, data: { to: "venue", actId: null } });
  });

  test("rejects a request to a band without the band", () => {
    const result = parseForm(
      newRequestInputSchema,
      formData({ to: "act", venueId, dates: rows({ date: "2027-03-14" }) }),
    );

    assert(!result.success);
    expect(result.errors).toStrictEqual({ actId: "actRequired" });
  });

  test("reads a request to a festival without dates or venue", () => {
    const festivalId = faker.string.uuid();

    const result = parseForm(
      newRequestInputSchema,
      formData({ to: "festival", venueId, actId, festivalId, dates: rows({ date: "2027-03-14" }) }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { to: "festival", festivalId, venueId: null, actId: null, dates: [] },
    });
  });

  test("rejects a request to a festival without the festival", () => {
    const result = parseForm(newRequestInputSchema, formData({ to: "festival" }));

    assert(!result.success);
    expect(result.errors).toStrictEqual({ festivalId: "festivalRequired" });
  });

  test("still asks a venue or band request for a date", () => {
    const result = parseForm(newRequestInputSchema, formData({ venueId }));

    assert(!result.success);
    expect(result.errors).toStrictEqual({ dates: "dateRequired" });
  });

  test("rejects an unknown counterpart", () => {
    const result = parseForm(
      newRequestInputSchema,
      formData({ to: "promoter", venueId, dates: rows({ date: "2027-03-14" }) }),
    );

    assert(!result.success);
    expect(Object.keys(result.errors)).toStrictEqual(["to"]);
  });

  test("rejects more than 20 dates", () => {
    const dates = Array.from({ length: 21 }, (_, day) => ({
      date: `2027-03-${String(day + 1).padStart(2, "0")}`,
    }));

    const result = parseForm(newRequestInputSchema, formData({ venueId, dates: rows(...dates) }));

    assert(!result.success);
    expect(result.errors.dates).toBe("tooManyDates");
  });

  test("rejects a follow-up in three weeks", () => {
    const values = { venueId, dates: rows({ date: "2027-03-14" }), followUpWeeks: "3" };

    const result = parseForm(newRequestInputSchema, formData(values));

    assert(!result.success);
    expect(Object.keys(result.errors)).toStrictEqual(["followUpWeeks"]);
  });
});

describe("venueYesInputSchema", () => {
  test("reads the next step and the options to withdraw", () => {
    const withdraw = [faker.string.uuid(), faker.string.uuid()];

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
    const withdraw = [faker.string.uuid()];

    const result = parseForm(confirmInputSchema, formData({ withdraw: JSON.stringify(withdraw) }));

    expect(result).toStrictEqual({ success: true, data: { reason: "", withdraw } });
  });
});
