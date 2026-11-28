import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { newDateRow } from "./booking";
import { newRequestInputSchema } from "./booking.schema";

type PostedRow = { date: string; venueId?: string };

function rows(...posted: PostedRow[]): string {
  return JSON.stringify(posted);
}

describe("newDateRow", () => {
  test("starts without a date and without a venue", () => {
    const row = newDateRow();

    expect(row).toStrictEqual({ date: "", venueId: null });
  });
});

describe("venues of the requested dates", () => {
  const venueId = faker.string.uuid();
  const actId = faker.string.uuid();

  test("gives each date of a request to a band its own venue, or none", () => {
    const otherVenueId = faker.string.uuid();
    const dates = rows(
      { date: "2027-03-14", venueId },
      { date: "2027-03-15" },
      { date: "2027-03-17", venueId: otherVenueId },
    );

    const result = parseForm(newRequestInputSchema, formData({ to: "act", actId, dates }));

    expect(result).toMatchObject({
      success: true,
      data: {
        dates: [
          { date: "2027-03-14", venueId },
          { date: "2027-03-15", venueId: null },
          { date: "2027-03-17", venueId: otherVenueId },
        ],
      },
    });
  });

  test("ignores a shared venue posted with a request to a band", () => {
    const result = parseForm(
      newRequestInputSchema,
      formData({ to: "act", actId, venueId, dates: rows({ date: "2027-03-14" }) }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { venueId: null, dates: [{ date: "2027-03-14", venueId: null }] },
    });
  });

  test("puts the venue of a request to a venue on every date", () => {
    const dates = rows(
      { date: "2027-03-14", venueId: faker.string.uuid() },
      { date: "2027-03-21" },
    );

    const result = parseForm(newRequestInputSchema, formData({ venueId, dates }));

    expect(result).toMatchObject({
      success: true,
      data: {
        dates: [
          { date: "2027-03-14", venueId },
          { date: "2027-03-21", venueId },
        ],
      },
    });
  });

  test("rejects a venue that is no id", () => {
    const dates = rows({ date: "2027-03-14", venueId: "Molotow" });

    const result = parseForm(newRequestInputSchema, formData({ to: "act", actId, dates }));

    expect(result.success).toBe(false);
  });
});
