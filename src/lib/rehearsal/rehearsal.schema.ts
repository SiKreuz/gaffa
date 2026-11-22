import { z } from "zod";

import { weekdays } from "#lib/enums.js";
import { checkbox, isoDate, optionalIsoDate, text, time, validationMessage } from "#lib/forms.js";

import { isShortEnough, seriesDates } from "./rehearsal";

const requiredTime = time.refine((value) => value !== "", validationMessage("timeRequired"));

const endAfterStart = {
  message: validationMessage("endAfterStart"),
  path: ["end"],
};

const rehearsalFields = {
  start: requiredTime,
  end: requiredTime,
  place: text(200),
  notes: text(2000),
};

export const rehearsalInputSchema = z
  .object({ date: isoDate, endDate: optionalIsoDate, ...rehearsalFields })
  .refine((rehearsal) => rehearsal.endDate === null || rehearsal.endDate > rehearsal.date, {
    message: validationMessage("endDateAfterDate"),
    path: ["endDate"],
  })
  .refine((rehearsal) => rehearsal.endDate === null || isShortEnough(rehearsal), {
    message: validationMessage("spanTooLong"),
    path: ["endDate"],
  })
  .refine(
    (rehearsal) => rehearsal.endDate !== null || rehearsal.end > rehearsal.start,
    endAfterStart,
  );

export type RehearsalInput = z.output<typeof rehearsalInputSchema>;

const untilIssue = (message: Parameters<typeof validationMessage>[0]) => ({
  message: validationMessage(message),
  path: ["until"],
});

const seriesRange = z.object({ weekday: z.enum(weekdays), from: isoDate, until: isoDate });

function isRange(series: unknown): series is z.output<typeof seriesRange> {
  return seriesRange.safeParse(series).success;
}

export const rehearsalSeriesInputSchema = z
  .object({
    weekday: z.enum(weekdays, { error: validationMessage("weekdayRequired") }),
    from: isoDate,
    until: optionalIsoDate,
    ...rehearsalFields,
  })
  .refine((series) => series.end > series.start, endAfterStart)
  .refine((series) => !isRange(series) || series.until >= series.from, untilIssue("untilAfterFrom"))
  .refine(
    (series) => !isRange(series) || series.until < series.from || seriesDates(series).length > 0,
    untilIssue("seriesEmpty"),
  );

export type RehearsalSeriesInput = z.output<typeof rehearsalSeriesInputSchema>;

export const autoYesInputSchema = z.object({ on: checkbox });

export type AutoYesInput = z.output<typeof autoYesInputSchema>;
