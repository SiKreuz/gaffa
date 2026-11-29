import { z } from "zod";

import { rsvpAnswers, weekdays } from "#lib/enums.js";
import { rehearsalIdSchema, rehearsalSeriesIdSchema, userIdSchema } from "#lib/ids.js";

const rehearsalSeriesSchema = z.object({
  id: rehearsalSeriesIdSchema,
  weekday: z.enum(weekdays),
  until: z.string().nullable(),
});

export type RehearsalSeries = z.output<typeof rehearsalSeriesSchema>;

export const rehearsalSchema = z.object({
  id: rehearsalIdSchema,
  date: z.string(),
  endDate: z.string().nullable(),
  start: z.string(),
  end: z.string(),
  place: z.string(),
  notes: z.string(),
  cancelled: z.boolean(),
  series: rehearsalSeriesSchema.nullable(),
  detached: z.boolean(),
  rsvps: z.array(z.object({ userId: userIdSchema, answer: z.enum(rsvpAnswers) })),
});

export type Rehearsal = z.output<typeof rehearsalSchema>;

export const rehearsalSeriesSummarySchema = z.object({
  id: rehearsalSeriesIdSchema,
  weekday: z.enum(weekdays),
  start: z.string(),
  end: z.string(),
  place: z.string(),
  autoYes: z.boolean(),
});

export type RehearsalSeriesSummary = z.output<typeof rehearsalSeriesSummarySchema>;
