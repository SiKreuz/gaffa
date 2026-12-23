import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { newGigInputSchema } from "./newGig.schema";

type PostedRow = { date: string; venueId?: string };

function rows(...posted: PostedRow[]): string {
  return JSON.stringify(posted);
}

function offer(values: Record<string, string>) {
  return parseForm(newGigInputSchema, formData({ stage: "pending", ...values }));
}

function fixed(values: Record<string, string>) {
  return parseForm(newGigInputSchema, formData({ stage: "confirmed", ...values }));
}

const venueId = fakeId("venue");
const festivalId = fakeId("festival");
const tourId = fakeId("tour");

describe("newGigInputSchema for an offer", () => {
  test("reads an offer on two dates with a tour and an answer-by date", () => {
    const result = offer({
      venueId,
      tourId,
      answerBy: "2027-03-01",
      dates: rows({ date: "2027-03-14" }, { date: "2027-03-15" }),
    });

    expect(result).toMatchObject({
      success: true,
      data: { stage: "pending", tourId, answerBy: "2027-03-01", dates: { length: 2 } },
    });
  });

  test("rejects an answer-by date after the earliest date", () => {
    const result = offer({
      venueId,
      answerBy: "2027-03-15",
      dates: rows({ date: "2027-03-20" }, { date: "2027-03-14" }),
    });

    assert(!result.success);

    expect(result.errors).toStrictEqual({ answerBy: "afterGig" });
  });

  test("asks an offer at a festival for its days, without a venue per day", () => {
    const result = offer({
      to: "festival",
      festivalId,
      dates: rows({ date: "2027-08-13", venueId }, { date: "2027-08-14" }),
    });

    expect(result).toMatchObject({
      success: true,
      data: {
        dates: [
          { date: "2027-08-13", venueId: null },
          { date: "2027-08-14", venueId: null },
        ],
      },
    });
  });

  test("rejects an offer at a festival without a day", () => {
    const result = offer({ to: "festival", festivalId });

    assert(!result.success);

    expect(result.errors).toStrictEqual({ dates: "dateRequired" });
  });
});

describe("newGigInputSchema for a fixed gig", () => {
  test("reads a fixed gig on one date with a tour and drops the answer-by date", () => {
    const result = fixed({
      venueId,
      tourId,
      answerBy: "2027-03-01",
      dates: rows({ date: "2021-03-14" }),
    });

    expect(result).toMatchObject({
      success: true,
      data: {
        stage: "confirmed",
        tourId,
        answerBy: null,
        dates: [{ date: "2021-03-14", venueId }],
      },
    });
  });

  test("rejects a fixed gig on two dates", () => {
    const result = fixed({ venueId, dates: rows({ date: "2027-03-14" }, { date: "2027-03-15" }) });

    assert(!result.success);

    expect(result.errors).toStrictEqual({ dates: "oneDateOnly" });
  });

  test("rejects a fixed gig with only a name", () => {
    const result = fixed({
      title: "Hochzeit",
      dates: rows({ date: "2027-03-14" }),
    });

    assert(!result.success);

    expect(result.errors).toStrictEqual({ venueId: "venueRequired" });
  });
});

describe("newGigInputSchema stage", () => {
  test("rejects a missing stage", () => {
    const result = parseForm(
      newGigInputSchema,
      formData({ venueId, dates: rows({ date: "2027-03-14" }) }),
    );

    assert(!result.success);

    expect(Object.keys(result.errors)).toStrictEqual(["stage"]);
  });

  test("rejects a stage a new gig can't start in", () => {
    const result = parseForm(
      newGigInputSchema,
      formData({ stage: "cancelled", venueId, dates: rows({ date: "2027-03-14" }) }),
    );

    assert(!result.success);

    expect(Object.keys(result.errors)).toStrictEqual(["stage"]);
  });
});
