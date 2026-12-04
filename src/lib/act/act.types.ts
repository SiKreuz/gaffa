import { z } from "zod";

import { contactSummarySchema } from "#lib/contact/contact.types.js";
import { gigStatuses } from "#lib/enums.js";
import { actIdSchema, gigIdSchema } from "#lib/ids.js";

export const actSchema = z.object({
  id: actIdSchema,
  name: z.string(),
  city: z.string(),
  link: z.string(),
  notes: z.string(),
});

export type Act = z.output<typeof actSchema>;

export const actRefSchema = actSchema.pick({ id: true, name: true });

export type ActRef = z.output<typeof actRefSchema>;

export const actSummarySchema = z.object({
  id: actIdSchema,
  name: z.string(),
  city: z.string(),
});

export type ActSummary = z.output<typeof actSummarySchema>;

export const actGigSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
});

export type ActGig = z.output<typeof actGigSchema>;

export const actDetailSchema = actSchema.extend({
  contacts: z.array(contactSummarySchema),
  headlined: z.array(actGigSchema),
  supported: z.array(actGigSchema),
});

export type ActDetail = z.output<typeof actDetailSchema>;
