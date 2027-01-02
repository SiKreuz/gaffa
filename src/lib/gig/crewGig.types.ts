import { z } from "zod";

import { gigStatuses, lodgingTypes, rsvpAnswers } from "#lib/enums.js";
import { gigHospitalitySchema } from "#lib/hospitality/hospitality.types.js";
import { gigIdSchema, tourIdSchema, userIdSchema } from "#lib/ids.js";
import { crewTravelSchema } from "#lib/travel/travel.types.js";
import { crewVenueSchema, daySheetVenueSchema } from "#lib/venue/venue.types.js";

import { gigBasicsSchema, gigDetailSchema, gigRsvpSchema, supportActSchema } from "./gig.types";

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
  settled: z.boolean(),
  answer: z.enum(rsvpAnswers).nullable(),
});

export type CrewGigSummary = z.output<typeof crewGigSummarySchema>;

const daySheetBasicsSchema = gigBasicsSchema.pick({ title: true, date: true, status: true });

export const daySheetGigSchema = gigDetailSchema
  .pick({
    id: true,
    headliner: true,
    timetable: true,
    contacts: true,
    tech: true,
    accommodation: true,
  })
  .extend({
    venue: daySheetVenueSchema.nullable(),
    lineup: z.array(supportActSchema.extend({ fee: z.null() })),
    hospitality: gigHospitalitySchema.extend({ buyout: z.null() }),
    basics: daySheetBasicsSchema,
    travel: crewTravelSchema,
    coming: z.array(userIdSchema),
  });

export type DaySheetGig = z.output<typeof daySheetGigSchema>;

export const crewGigSchema = daySheetGigSchema.extend({
  basics: daySheetBasicsSchema.extend({ notes: gigBasicsSchema.shape.notes }),
  venue: crewVenueSchema.nullable(),
  festival: gigDetailSchema.shape.festival,
  lineup: gigDetailSchema.shape.lineup,
  hospitality: gigHospitalitySchema,
  deal: gigDetailSchema.shape.deal,
  settled: gigDetailSchema.shape.settled,
  figures: z.object({
    people: z.number(),
    travel: z.number().nullable(),
    roundTrip: z.boolean(),
    support: z.number().nullable(),
  }),
  answers: z.array(gigRsvpSchema.pick({ userId: true, answer: true })),
});

export type CrewGig = z.output<typeof crewGigSchema>;
