import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { festivalInputSchema } from "./festival.schema";

const name = faker.music.genre();

describe("festivalInputSchema", () => {
  test("parses a festival without a venue", () => {
    const result = parseForm(
      festivalInputSchema,
      formData({ name, startDate: "2027-06-11", endDate: "2027-06-13" }),
    );

    expect(result).toStrictEqual({
      success: true,
      data: {
        name,
        startDate: "2027-06-11",
        endDate: "2027-06-13",
        venueId: null,
        link: "",
        notes: "",
      },
    });
  });

  test.for([
    { endDate: "2027-06-10", error: "lastDayBeforeFirst" },
    { endDate: "2027-06-25", error: "spanTooLong" },
    { endDate: "", error: "dateRequired" },
  ])("refuses the last day $endDate", ({ endDate, error }) => {
    const result = parseForm(
      festivalInputSchema,
      formData({ name, startDate: "2027-06-11", endDate }),
    );

    expect(result).toMatchObject({ success: false, errors: { endDate: error } });
  });

  test.for([
    { startDate: "", endDate: "2027-01-01" },
    { startDate: "", endDate: "" },
    { startDate: "x", endDate: "y" },
  ])("asks for the first day when it is $startDate", ({ startDate, endDate }) => {
    const result = parseForm(festivalInputSchema, formData({ name, startDate, endDate }));

    expect(result).toMatchObject({ success: false, errors: { startDate: "dateRequired" } });
  });
});
