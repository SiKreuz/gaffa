import { z } from "zod";

import { taskLevels } from "#lib/checklist/checklist.types.js";
import { dealTypes, gigStatuses, requestOutcomes, requestTargets } from "#lib/enums.js";
import { gigRsvpSchema } from "#lib/gig/gig.types.js";
import { actIdSchema, festivalIdSchema, gigIdSchema } from "#lib/ids.js";

const availabilitySchema = z.object({
  yes: z.number(),
  answered: z.number(),
  total: z.number(),
  open: z.array(z.string()),
  out: z.array(z.string()),
});

export type Availability = z.output<typeof availabilitySchema>;

export const bookingOptionSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  openUntil: z.string().nullable(),
  status: z.enum(gigStatuses),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
  to: z.enum(requestTargets),
  act: z.object({ id: actIdSchema, name: z.string() }).nullable(),
  festival: z
    .object({ id: festivalIdSchema, name: z.string(), startDate: z.string(), endDate: z.string() })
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
  rsvps: z.array(gigRsvpSchema),
  dealType: z.enum(dealTypes),
  fee: z.number().nullable(),
  net: z.number().nullable(),
  tripKm: z.number().nullable(),
  engineerOpen: z.boolean(),
  houseEngineer: z.boolean(),
});

export type BookingOption = z.output<typeof bookingOptionSchema>;

const taskBaseSchema = z.object({
  dueDate: z.string().nullable(),
  level: z.enum(taskLevels),
  gig: z.object({
    id: gigIdSchema,
    title: z.string(),
    date: z.string(),
    city: z.string().nullable(),
  }),
});

const requestTaskKinds = ["followUp", "tellVenue"] as const;

export const requestTaskSchema = taskBaseSchema.extend({
  id: z.templateLiteral([z.enum(requestTaskKinds), ":", gigIdSchema]),
  kind: z.enum(requestTaskKinds),
  venue: z.string(),
});

export type RequestTask = z.output<typeof requestTaskSchema>;

export const engineerOutTaskSchema = taskBaseSchema.extend({
  id: z.templateLiteral(["engineerOut:", gigIdSchema]),
  kind: z.literal("engineerOut"),
  names: z.array(z.string()),
});

export type EngineerOutTask = z.output<typeof engineerOutTaskSchema>;

export type BookingTask = RequestTask | EngineerOutTask;
