import { z } from "zod";

import { gigStatuses, lodgingTypes } from "#lib/enums.js";
import { gigHospitalitySchema } from "#lib/hospitality/hospitality.types.js";
import { gigIdSchema, tourIdSchema, userIdSchema } from "#lib/ids.js";
import { crewTravelSchema } from "#lib/travel/travel.types.js";
import { crewVenueSchema } from "#lib/venue/venue.types.js";

import { gigBasicsSchema, gigDetailSchema, supportActSchema } from "./gig.types";

export const crewGigSummarySchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
  tour: z.object({ id: tourIdSchema, name: z.string() }).nullable(),
  departure: z.string(),
  getIn: z.string(),
  showTime: z.string(),
  sleepsAt: z
    .object({ name: z.string(), type: z.enum(lodgingTypes).nullable(), position: z.number() })
    .nullable(),
  accommodationNotNeeded: z.boolean(),
  car: z.string().nullable(),
});

export type CrewGigSummary = z.output<typeof crewGigSummarySchema>;

export const crewGigSchema = gigDetailSchema
  .pick({
    id: true,
    headliner: true,
    timetable: true,
    contacts: true,
    tech: true,
    accommodation: true,
  })
  .extend({
    venue: crewVenueSchema.nullable(),
    lineup: z.array(supportActSchema.extend({ fee: z.null() })),
    hospitality: gigHospitalitySchema.extend({ buyout: z.null() }),
    basics: gigBasicsSchema.pick({ title: true, date: true, status: true }),
    travel: crewTravelSchema,
    coming: z.array(userIdSchema),
  });

export type CrewGig = z.output<typeof crewGigSchema>;
