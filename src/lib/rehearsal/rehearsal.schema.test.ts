import { faker } from "@faker-js/faker/locale/en";
import { describe, expect, test } from "vitest";

import { parseForm } from "#lib/forms.js";
import { formData } from "#lib/testing/formData.js";

import {
  autoYesInputSchema,
  rehearsalInputSchema,
  rehearsalSeriesInputSchema,
} from "./rehearsal.schema";

describe("autoYesInputSchema", () => {
  test.for([
    [{ on: "on" }, true],
    [{}, false],
  ] as const)("parses %o as %s", ([fields, on]) => {
    const result = parseForm(autoYesInputSchema, formData(fields));

    expect(result).toStrictEqual({ success: true, data: { on } });
  });
});

const series = {
  weekday: "tue",
  from: "2026-11-14",
  until: "2027-02-02",
  start: "19:00",
  end: "22:00",
};

describe("rehearsalSeriesInputSchema", () => {
  test("parses a weekly series", () => {
    const place = faker.location.street();

    const result = parseForm(rehearsalSeriesInputSchema, formData({ ...series, place }));

    expect(result).toStrictEqual({
      success: true,
      data: { ...series, place, notes: "" },
    });
  });

  test("parses a series without an end date", () => {
    const result = parseForm(rehearsalSeriesInputSchema, formData({ ...series, until: "" }));

    expect(result).toMatchObject({ success: true, data: { until: null } });
  });

  test("parses a series that runs for more than a year", () => {
    const result = parseForm(
      rehearsalSeriesInputSchema,
      formData({ ...series, until: "2028-11-30" }),
    );

    expect(result).toMatchObject({ success: true, data: { until: "2028-11-30" } });
  });

  test.for([
    { name: "a missing weekday", fields: { weekday: "" }, errors: { weekday: "weekdayRequired" } },
    {
      name: "an unknown weekday",
      fields: { weekday: "xyz" },
      errors: { weekday: "weekdayRequired" },
    },
    {
      name: "an invalid end date",
      fields: { until: "2026-02-30" },
      errors: { until: "dateRequired" },
    },
    { name: "a missing start date", fields: { from: "" }, errors: { from: "dateRequired" } },
    {
      name: "an invalid start date",
      fields: { from: "2026-13-40" },
      errors: { from: "dateRequired" },
    },
    {
      name: "an end date in the year 9999",
      fields: { until: "9999-12-31" },
      errors: { until: "dateOutOfRange" },
    },
    {
      name: "a start date in the year 1026",
      fields: { from: "1026-11-14" },
      errors: { from: "dateOutOfRange" },
    },
    {
      name: "an end date before the start date",
      fields: { until: "2026-11-01" },
      errors: { until: "untilAfterFrom" },
    },
    {
      name: "a range without the weekday",
      fields: { from: "2026-11-18", until: "2026-11-23" },
      errors: { until: "seriesEmpty" },
    },
    {
      name: "an end before the start time",
      fields: { end: "18:00" },
      errors: { end: "endAfterStart" },
    },
  ])("rejects $name", ({ fields, errors }) => {
    const result = parseForm(rehearsalSeriesInputSchema, formData({ ...series, ...fields }));

    expect(result).toMatchObject({ success: false, errors });
  });
});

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
      data: { date: "2026-11-17", endDate: null, start: "19:00", end: "22:00", place, notes },
    });
  });

  test("parses a rehearsal over several days whose end time is before its start time", () => {
    const result = parseForm(
      rehearsalInputSchema,
      formData({ date: "2026-11-13", endDate: "2026-11-15", start: "18:00", end: "16:00" }),
    );

    expect(result).toMatchObject({
      success: true,
      data: { date: "2026-11-13", endDate: "2026-11-15", start: "18:00", end: "16:00" },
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
    { name: "a last day 14 days after the first", endDate: "2026-12-01" },
    { name: "an end time before the start time over several days", endDate: "2026-11-18" },
  ])("accepts $name", ({ endDate }) => {
    const result = parseForm(
      rehearsalInputSchema,
      formData({ date: "2026-11-17", endDate, start: "19:00", end: "10:00" }),
    );

    expect(result).toMatchObject({ success: true, data: { endDate } });
  });

  test.for<{ name: string; fields: Record<string, string>; errors: Record<string, string> }>([
    { name: "a missing date", fields: { date: "" }, errors: { date: "dateRequired" } },
    {
      name: "a missing date with an end date",
      fields: { date: "", endDate: "2026-12-01" },
      errors: { date: "dateRequired" },
    },
    { name: "a missing start", fields: { start: "" }, errors: { start: "timeRequired" } },
    { name: "a missing end", fields: { end: "" }, errors: { end: "timeRequired" } },
    { name: "an invalid time", fields: { start: "25:00" }, errors: { start: "invalidTime" } },
    { name: "an end before the start", fields: { end: "18:00" }, errors: { end: "endAfterStart" } },
    { name: "an end at the start", fields: { end: "19:00" }, errors: { end: "endAfterStart" } },
    {
      name: "an invalid end date",
      fields: { endDate: "2026-02-30" },
      errors: { endDate: "dateRequired" },
    },
    {
      name: "an end date on the start date",
      fields: { endDate: "2026-11-17" },
      errors: { endDate: "endDateAfterDate" },
    },
    {
      name: "an end date before the start date",
      fields: { endDate: "2026-11-16" },
      errors: { endDate: "endDateAfterDate" },
    },
    {
      name: "an end date more than 14 days after the start date",
      fields: { endDate: "2026-12-02" },
      errors: { endDate: "spanTooLong" },
    },
  ])("rejects $name", ({ fields, errors }) => {
    const result = parseForm(
      rehearsalInputSchema,
      formData({ date: "2026-11-17", start: "19:00", end: "22:00", ...fields }),
    );

    expect(result).toMatchObject({ success: false, errors });
  });
});
