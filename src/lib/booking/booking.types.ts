import { z } from "zod";

import { taskLevels } from "#lib/checklist/checklist.types.js";
import { dealTypes, gigStatuses, requestOutcomes, requestTargets } from "#lib/enums.js";

export const availabilitySchema = z.object({
  yes: z.number(),
  answered: z.number(),
  total: z.number(),
  open: z.array(z.string()),
  out: z.array(z.string()),
});

export type Availability = z.output<typeof availabilitySchema>;

export const bookingOptionSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  openUntil: z.string().nullable(),
  status: z.enum(gigStatuses),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
  to: z.enum(requestTargets),
  act: z.object({ id: z.string(), name: z.string() }).nullable(),
  festival: z
    .object({ id: z.string(), name: z.string(), startDate: z.string(), endDate: z.string() })
    .nullable(),
  contact: z.string().nullable(),
  requestedAt: z.string().nullable(),
  followUpOn: z.string().nullable(),
  venueAcceptedAt: z.date().nullable(),
  answerBy: z.string().nullable(),
  outcome: z.enum(requestOutcomes).nullable(),
  note: z.string().nullable(),
  venueTold: z.boolean(),
  availability: availabilitySchema,
  dealType: z.enum(dealTypes),
  fee: z.number().nullable(),
  net: z.number().nullable(),
  tripKm: z.number().nullable(),
});

export type BookingOption = z.output<typeof bookingOptionSchema>;

export const bookingTaskSchema = z.object({
  id: z.string(),
  kind: z.enum(["followUp", "tellVenue"]),
  venue: z.string(),
  dueDate: z.string().nullable(),
  level: z.enum(taskLevels),
  gig: z.object({
    id: z.string(),
    title: z.string(),
    date: z.string(),
    city: z.string().nullable(),
  }),
});

export type BookingTask = z.output<typeof bookingTaskSchema>;
