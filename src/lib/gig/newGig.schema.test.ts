import { assert, describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";
import { fakeId } from "#lib/testing/ids.js";

import { newGigInputSchema } from "./newGig.schema";

type PostedRow = { date: string; venueId?: string };

function rows(...posted: PostedRow[]): string {
  return JSON.stringify(posted);
}

function request(values: Record<string, string>) {
  return parseForm(newGigInputSchema, formData({ stage: "requested", ...values }));
}

const venueId = fakeId("venue");
const actId = fakeId("act");
const festivalId = fakeId("festival");
const tourId = fakeId("tour");

describe("newGigInputSchema for a request", () => {
  test("reads a request on two dates with the defaults", () => {
    const result = request({
      venueId,
      dates: rows({ date: "2027-03-14" }, { date: "2027-03-21" }),
    });

    expect(result).toStrictEqual({
      success: true,
      data: {
        stage: "requested",
        to: "venue",
        type: "club",
        title: "",
        venueId,
        actId: null,
        festivalId: null,
        contactId: null,
        tourId: null,
        dates: [
          { date: "2027-03-14", venueId },
          { date: "2027-03-21", venueId },
        ],
        dealType: "fixedFee",
        fee: null,
        doorPercent: null,
        rent: null,
        followUpWeeks: 2,
        answerBy: null,
        note: "",
      },
    });
  });

  test("reads the name, contact, deal, a fee with a decimal comma, the weeks and the note", () => {
    const contactId = fakeId("contact");

    const result = request({
      title: "  Kneipenfestival  ",
      venueId,
      contactId,
      dates: rows({ date: "2027-03-14" }),
      dealType: "doorDeal",
      fee: "1500,5",
      doorPercent: "70",
      followUpWeeks: "4",
      note: "  Per Mail  ",
    });

    expect(result).toMatchObject({
      success: true,
      data: {
        title: "Kneipenfestival",
        contactId,
        dealType: "doorDeal",
        fee: 1500.5,
        doorPercent: 70,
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
    const result = request(values);

    assert(!result.success);

    expect(result.errors[field]).toBe(error);
  });

  test("reads a request to a band as a support gig without a venue", () => {
    const result = request({ to: "act", actId, dates: rows({ date: "2027-03-14" }) });

    expect(result).toMatchObject({
      success: true,
      data: { to: "act", type: "support", actId, venueId: null },
    });
  });

  test("drops the band of a request to a venue", () => {
    const result = request({ to: "venue", actId, venueId, dates: rows({ date: "2027-03-14" }) });

    expect(result).toMatchObject({ success: true, data: { to: "venue", actId: null } });
  });

  test("rejects a request to a band without the band", () => {
    const result = request({ to: "act", venueId, dates: rows({ date: "2027-03-14" }) });

    assert(!result.success);

    expect(result.errors).toStrictEqual({ actId: "actRequired" });
  });

  test("reads a request to a festival without dates or venue", () => {
    const result = request({
      to: "festival",
      venueId,
      actId,
      festivalId,
      dates: rows({ date: "2027-03-14" }),
    });

    expect(result).toMatchObject({
      success: true,
      data: { to: "festival", type: "festival", festivalId, venueId: null, actId: null, dates: [] },
    });
  });

  test("rejects a request to a festival without the festival", () => {
    const result = request({ to: "festival" });

    assert(!result.success);

    expect(result.errors).toStrictEqual({ festivalId: "festivalRequired" });
  });

  test("still asks a venue or band request for a date", () => {
    const result = request({ venueId });

    assert(!result.success);

    expect(result.errors).toStrictEqual({ dates: "dateRequired" });
  });

  test("rejects an unknown counterpart", () => {
    const result = request({ to: "promoter", venueId, dates: rows({ date: "2027-03-14" }) });

    assert(!result.success);

    expect(Object.keys(result.errors)).toStrictEqual(["to"]);
  });

  test("rejects more than 20 dates", () => {
    const dates = Array.from({ length: 21 }, (_, day) => ({
      date: `2027-03-${String(day + 1).padStart(2, "0")}`,
    }));

    const result = request({ venueId, dates: rows(...dates) });

    assert(!result.success);

    expect(result.errors.dates).toBe("tooManyDates");
  });

  test("puts the venue of a request to a venue on every date", () => {
    const dates = rows({ date: "2027-03-14", venueId: fakeId("venue") }, { date: "2027-03-21" });

    const result = request({ venueId, dates });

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

  test("gives each date of a request to a band its own venue, or none", () => {
    const otherVenueId = fakeId("venue");
    const dates = rows(
      { date: "2027-03-14", venueId },
      { date: "2027-03-15" },
      { date: "2027-03-17", venueId: otherVenueId },
    );

    const result = request({ to: "act", actId, dates });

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

  test("rejects a venue that is no id", () => {
    const result = request({
      to: "act",
      actId,
      dates: rows({ date: "2027-03-14", venueId: "Molotow" }),
    });

    expect(result.success).toBe(false);
  });

  test("drops a tour and an answer-by date", () => {
    const result = request({
      venueId,
      tourId,
      answerBy: "2027-03-01",
      dates: rows({ date: "2027-03-14" }),
    });

    expect(result).toMatchObject({ success: true, data: { tourId: null, answerBy: null } });
  });
});
