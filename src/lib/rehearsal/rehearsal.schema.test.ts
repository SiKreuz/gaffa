import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { rehearsalInputSchema } from "./rehearsal.schema";

describe("rehearsalInputSchema", () => {
  test("parses a rehearsal with trimmed place and notes", () => {
    const place = faker.location.streetAddress();
    const notes = faker.lorem.sentence();

    const result = parseForm(
      rehearsalInputSchema,
      formData({
        date: "2026-11-17",
        start: "19:00",
        end: "22:00",
        place: ` ${place} `,
        notes: ` ${notes} `,
      }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: { date: "2026-11-17", start: "19:00", end: "22:00", place, notes },
    });
  });

  test("leaves place and notes empty when not given", () => {
    const result = parseForm(
      rehearsalInputSchema,
      formData({ date: "2026-11-17", start: "19:00", end: "22:00" }),
    );

    expect(result).toMatchObject({ success: true, data: { place: "", notes: "" } });
  });

  test.for([
    { name: "a missing date", fields: { date: "" }, errors: { date: "dateRequired" } },
    { name: "a missing start", fields: { start: "" }, errors: { start: "timeRequired" } },
    { name: "a missing end", fields: { end: "" }, errors: { end: "timeRequired" } },
    { name: "an invalid time", fields: { start: "25:00" }, errors: { start: "invalidTime" } },
    { name: "an end before the start", fields: { end: "18:00" }, errors: { end: "endAfterStart" } },
    { name: "an end at the start", fields: { end: "19:00" }, errors: { end: "endAfterStart" } },
  ])("rejects $name", ({ fields, errors }) => {
    const result = parseForm(
      rehearsalInputSchema,
      formData({ date: "2026-11-17", start: "19:00", end: "22:00", ...fields }),
    );

    expect(result).toMatchObject({ success: false, errors });
  });
});
