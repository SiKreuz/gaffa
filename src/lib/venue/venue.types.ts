import { z } from "zod";

import { contactSummarySchema } from "#lib/contact/contact.types.js";
import { dealTypes, gigStatuses, invoiceStatuses } from "#lib/enums.js";

export const venueSchema = z.object({
  id: z.string(),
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

export const venueSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  city: z.string(),
  capacity: z.number().nullable(),
});

export type VenueSummary = z.output<typeof venueSummarySchema>;

const venueGigSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  invoiceStatus: z.enum(invoiceStatuses),
  dealType: z.enum(dealTypes),
});

export const venueDetailSchema = venueSchema.extend({
  gigs: z.array(venueGigSchema),
  contacts: z.array(contactSummarySchema),
});

export type VenueDetail = z.output<typeof venueDetailSchema>;
