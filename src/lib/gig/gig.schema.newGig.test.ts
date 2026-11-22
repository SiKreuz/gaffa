import { faker } from "@faker-js/faker";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import { newGigInputSchema } from "./gig.schema";

const anyMessage: unknown = expect.any(String);
const date = faker.date.future().toISOString().slice(0, 10);

describe("newGigInputSchema", () => {
  test("needs a venue or a title", () => {
    const result = parseForm(newGigInputSchema, formData({ date }));

    expect(result).toMatchObject({
      success: false,
      errors: { venueName: "venueOrName" },
    });
  });

  test("reports only the date when the date is invalid", () => {
    const result = parseForm(newGigInputSchema, formData({ date: "" }));

    expect(result).toStrictEqual({
      success: false,
      errors: { date: "dateRequired" },
      values: { date: "" },
    });
  });

  test("accepts a venue name without a title", () => {
    const venueName = faker.company.name();

    const result = parseForm(newGigInputSchema, formData({ date, venueName: ` ${venueName} ` }));

    expect(result).toStrictEqual({
      success: true,
      data: { title: "", date, venueName, status: "pending" },
    });
  });

  const gig = { date: "2027-06-12", venueName: faker.company.name() };

  test.for(["requested", "pending", "confirmed"] as const)("accepts the status %s", (status) => {
    const result = parseForm(newGigInputSchema, formData({ ...gig, status }));

    expect(result).toMatchObject({ success: true, data: { status } });
  });

  test("rejects an unknown status", () => {
    const result = parseForm(newGigInputSchema, formData({ ...gig, status: "declined" }));

    expect(result).toMatchObject({ success: false, errors: { status: anyMessage } });
  });

  test.for([
    ["2027-05-17", "2027-05-17"],
    ["2027-06-12", "2027-06-12"],
    ["", null],
  ] as const)("keeps the answer-by date %o of a request", ([answerBy, expected]) => {
    const result = parseForm(newGigInputSchema, formData({ ...gig, status: "pending", answerBy }));

    expect(result).toMatchObject({ success: true, data: { answerBy: expected } });
  });

  test("rejects an answer-by date after the gig", () => {
    const result = parseForm(
      newGigInputSchema,
      formData({ ...gig, status: "pending", answerBy: "2027-06-13" }),
    );

    expect(result).toMatchObject({ success: false, errors: { answerBy: "answerByAfterGig" } });
  });

  test("drops the answer-by date of a confirmed gig", () => {
    const result = parseForm(
      newGigInputSchema,
      formData({ ...gig, status: "confirmed", answerBy: "2027-06-13" }),
    );

    expect(result).toMatchObject({ success: true, data: { status: "confirmed", answerBy: null } });
  });

  test("drops the answer-by date of a request to a venue", () => {
    const result = parseForm(
      newGigInputSchema,
      formData({ ...gig, status: "requested", answerBy: "2027-06-13" }),
    );

    expect(result).toMatchObject({ success: true, data: { status: "requested", answerBy: null } });
  });
});
