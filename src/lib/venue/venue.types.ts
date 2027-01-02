import { z } from "zod";

import { contactSummarySchema } from "#lib/contact/contact.types.js";
import { gigStatuses } from "#lib/enums.js";
import { gigIdSchema, venueIdSchema } from "#lib/ids.js";

export const venueSchema = z.object({
  id: venueIdSchema,
  name: z.string(),
  address: z.string(),
  postalCode: z.string(),
  city: z.string(),
  capacity: z.number().nullable(),
  website: z.string(),
  loadIn: z.string(),
  stage: z.string(),
  notes: z.string(),
  lat: z.number().nullable(),
  lon: z.number().nullable(),
});

export type Venue = z.output<typeof venueSchema>;

export const daySheetVenueSchema = venueSchema.pick({
  id: true,
  name: true,
  address: true,
  postalCode: true,
  city: true,
  capacity: true,
  website: true,
  loadIn: true,
  stage: true,
});

export const crewVenueSchema = daySheetVenueSchema.extend({ notes: venueSchema.shape.notes });

export type CrewVenue = z.output<typeof crewVenueSchema>;

export const venueSummarySchema = z.object({
  id: venueIdSchema,
  name: z.string(),
  city: z.string(),
  capacity: z.number().nullable(),
});

export type VenueSummary = z.output<typeof venueSummarySchema>;

const venueGigSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  settled: z.boolean(),
});

export const venueDetailSchema = venueSchema.extend({
  gigs: z.array(venueGigSchema),
  contacts: z.array(contactSummarySchema),
});

export type VenueDetail = z.output<typeof venueDetailSchema>;
