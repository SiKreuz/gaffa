import { z } from "zod";

import { contactSummarySchema } from "#lib/contact/contact.types.js";
import { gigStatuses } from "#lib/enums.js";

export const festivalSchema = z.object({
  id: z.string(),
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  venueId: z.string().nullable(),
  link: z.string(),
  notes: z.string(),
});

export type Festival = z.output<typeof festivalSchema>;

export const festivalSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  city: z.string(),
});

export type FestivalSummary = z.output<typeof festivalSummarySchema>;

const festivalGigSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
});

export const festivalDetailSchema = festivalSchema.extend({
  venue: z.object({ id: z.string(), name: z.string(), city: z.string() }).nullable(),
  contacts: z.array(contactSummarySchema),
  gigs: z.array(festivalGigSchema),
});

export type FestivalDetail = z.output<typeof festivalDetailSchema>;
