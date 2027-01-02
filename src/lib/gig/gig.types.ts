import { z } from "zod";

import { gigTasksSchema } from "#lib/checklist/checklist.types.js";
import { gigContactSchema } from "#lib/contact/contact.types.js";
import { gigDealSchema } from "#lib/deal/deal.types.js";
import {
  gigStatuses,
  gigTypes,
  requestOutcomes,
  rsvpAnswers,
  timetableKinds,
  requestTargets,
} from "#lib/enums.js";
import {
  gigAccommodationSchema,
  gigHospitalitySchema,
} from "#lib/hospitality/hospitality.types.js";
import {
  actIdSchema,
  festivalIdSchema,
  gigIdSchema,
  supportActIdSchema,
  timetableEntryIdSchema,
  tourIdSchema,
  userIdSchema,
  venueIdSchema,
} from "#lib/ids.js";
import { gigTechSchema } from "#lib/tech/tech.types.js";
import { tourLegSchema } from "#lib/tour/tour.types.js";
import { gigTravelSchema } from "#lib/travel/travel.types.js";
import { venueSchema } from "#lib/venue/venue.types.js";

export const gigNeighbourSchema = z.object({ id: gigIdSchema, date: z.string() });
export type GigNeighbour = z.output<typeof gigNeighbourSchema>;

export const gigNeighboursSchema = z.object({
  previous: gigNeighbourSchema.nullable(),
  next: gigNeighbourSchema.nullable(),
});
export type GigNeighbours = z.output<typeof gigNeighboursSchema>;

export const gigChoiceSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
});
export type GigChoice = z.output<typeof gigChoiceSchema>;

export const gigSummarySchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  openUntil: z.string().nullable(),
  status: z.enum(gigStatuses),
  answerBy: z.string().nullable(),
  requestedAt: z.string().nullable(),
  followUpOn: z.string().nullable(),
  settled: z.boolean(),
  type: z.enum(gigTypes),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
  tour: z.object({ id: tourIdSchema, name: z.string() }).nullable(),
  departure: z.string(),
  getIn: z.string(),
  showTime: z.string(),
  hasSetlist: z.boolean(),
  tripKm: z.number().nullable(),
  net: z.number().nullable(),
  tasks: gigTasksSchema.nullable(),
  myRsvp: z.enum(rsvpAnswers).nullable(),
  answers: z.object({ yes: z.number(), total: z.number() }),
});

export type GigSummary = z.output<typeof gigSummarySchema>;

export const gigBasicsSchema = z.object({
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  type: z.enum(gigTypes),
  notes: z.string(),
  venueId: venueIdSchema.nullable(),
  tourId: tourIdSchema.nullable(),
  headlinerId: actIdSchema.nullable(),
  festivalId: festivalIdSchema.nullable(),
  openUntil: z.string().nullable(),
  answerBy: z.string().nullable(),
});

export type GigBasics = z.output<typeof gigBasicsSchema>;

export const timetableEntrySchema = z.object({
  id: timetableEntryIdSchema,
  kind: z.enum(timetableKinds),
  start: z.string(),
  end: z.string(),
  label: z.string(),
  fixed: z.boolean(),
});

export type TimetableEntry = z.output<typeof timetableEntrySchema>;

export const gigRsvpSchema = z.object({
  userId: userIdSchema,
  answer: z.enum(rsvpAnswers),
  answeredBy: z.string().nullable(),
});

export type GigRsvp = z.output<typeof gigRsvpSchema>;

export const gigCalendarEventSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  tour: z.object({ name: z.string(), position: z.number(), count: z.number() }).nullable(),
  venue: z
    .object({ name: z.string(), address: z.string(), postalCode: z.string(), city: z.string() })
    .nullable(),
  timetable: z.array(
    timetableEntrySchema.pick({ kind: true, start: true, end: true, label: true }),
  ),
  rsvps: z.array(gigRsvpSchema.pick({ userId: true, answer: true })),
});

export type GigCalendarEvent = z.output<typeof gigCalendarEventSchema>;

export const supportActSchema = z.object({
  id: supportActIdSchema,
  actId: actIdSchema,
  name: z.string(),
  link: z.string(),
  stageTime: z.string(),
  sharesBackline: z.boolean(),
  fee: z.number().nullable(),
});

export type SupportAct = z.output<typeof supportActSchema>;

export const gigRequestSchema = z.object({
  requestedAt: z.string().nullable(),
  requestedBy: z.string().nullable(),
  followUpOn: z.string().nullable(),
  outcome: z.enum(requestOutcomes).nullable(),
  to: z.enum(requestTargets).nullable(),
  venueToldAt: z.date().nullable(),
  venueAcceptedAt: z.date().nullable(),
});

export type GigRequest = z.output<typeof gigRequestSchema>;

const gigClosureSchema = z.object({
  at: z.date(),
  by: z.string().nullable(),
  reason: z.string(),
});

export type GigClosure = z.output<typeof gigClosureSchema>;

const frozenEstimateSchema = z.object({
  income: z.number().nullable(),
  travel: z.number().nullable(),
  support: z.number().nullable(),
  rent: z.number().nullable(),
  people: z.number(),
  at: z.date(),
});

export type FrozenEstimate = z.output<typeof frozenEstimateSchema>;

export const gigDetailSchema = z.object({
  id: gigIdSchema,
  basics: gigBasicsSchema,
  venue: venueSchema.nullable(),
  headliner: z.object({ id: actIdSchema, name: z.string() }).nullable(),
  festival: z
    .object({ id: festivalIdSchema, name: z.string(), startDate: z.string(), endDate: z.string() })
    .nullable(),
  tourLeg: tourLegSchema.nullable(),
  timetable: z.array(timetableEntrySchema),
  lineup: z.array(supportActSchema),
  contacts: z.array(gigContactSchema),
  deal: gigDealSchema,
  travel: gigTravelSchema,
  tech: gigTechSchema,
  hospitality: gigHospitalitySchema,
  accommodation: gigAccommodationSchema,
  rsvps: z.array(gigRsvpSchema),
  announcedAt: z.date().nullable(),
  requestAnnouncedAt: z.date().nullable(),
  answerReminderSentAt: z.date().nullable(),
  closure: gigClosureSchema.nullable(),
  request: gigRequestSchema.nullable(),
  planned: frozenEstimateSchema.nullable(),
  engineerShares: z.array(z.object({ userId: userIdSchema, amount: z.number() })),
  settled: z.boolean(),
});

export type GigDetail = z.output<typeof gigDetailSchema>;
