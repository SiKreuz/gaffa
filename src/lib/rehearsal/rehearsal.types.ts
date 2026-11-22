import { z } from "zod";

import { rsvpAnswers, weekdays } from "#lib/enums.js";

const rehearsalSeriesSchema = z.object({
  id: z.string(),
  weekday: z.enum(weekdays),
  until: z.string().nullable(),
});

export type RehearsalSeries = z.output<typeof rehearsalSeriesSchema>;

export const rehearsalSchema = z.object({
  id: z.string(),
  date: z.string(),
  endDate: z.string().nullable(),
  start: z.string(),
  end: z.string(),
  place: z.string(),
  notes: z.string(),
  cancelled: z.boolean(),
  series: rehearsalSeriesSchema.nullable(),
  detached: z.boolean(),
  rsvps: z.array(z.object({ userId: z.string(), answer: z.enum(rsvpAnswers) })),
});

export type Rehearsal = z.output<typeof rehearsalSchema>;

export const rehearsalSeriesSummarySchema = z.object({
  id: z.string(),
  weekday: z.enum(weekdays),
  start: z.string(),
  end: z.string(),
  place: z.string(),
  autoYes: z.boolean(),
});

export type RehearsalSeriesSummary = z.output<typeof rehearsalSeriesSummarySchema>;
