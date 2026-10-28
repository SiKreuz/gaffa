import { z } from "zod";

import { gigContactSchema } from "#lib/contact/contact.types.js";
import {
  accommodationTypes,
  backlineProviders,
  dealTypes,
  gigStatuses,
  gigTypes,
  invoiceStatuses,
  keys,
  timetableKinds,
} from "#lib/labels.js";
import { tourLegSchema } from "#lib/tour/tour.types.js";
import { carSchema } from "#lib/travel/car.types.js";
import { venueSchema } from "#lib/venue/venue.types.js";

export const gigSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  date: z.string(),
  status: z.enum(keys(gigStatuses)),
  type: z.enum(keys(gigTypes)),
  venue: z.object({ name: z.string(), city: z.string() }).nullable(),
  getIn: z.string(),
  showTime: z.string(),
  hasSetlist: z.boolean(),
});

export type GigSummary = z.output<typeof gigSummarySchema>;

export const gigBasicsSchema = z.object({
  title: z.string(),
  date: z.string(),
  status: z.enum(keys(gigStatuses)),
  type: z.enum(keys(gigTypes)),
  notes: z.string(),
  venueId: z.string().nullable(),
  tourId: z.string().nullable(),
});

export type GigBasics = z.output<typeof gigBasicsSchema>;

export const timetableEntrySchema = z.object({
  id: z.string(),
  kind: z.enum(keys(timetableKinds)),
  start: z.string(),
  end: z.string(),
  label: z.string(),
  fixed: z.boolean(),
});

export type TimetableEntry = z.output<typeof timetableEntrySchema>;

export const supportActSchema = z.object({
  id: z.string(),
  name: z.string(),
  link: z.string(),
  contact: z.string(),
  stageTime: z.string(),
  sharesBackline: z.boolean(),
});

export type SupportAct = z.output<typeof supportActSchema>;

export const presaleLinkSchema = z.object({
  id: z.string(),
  label: z.string(),
  url: z.string(),
});

export type PresaleLink = z.output<typeof presaleLinkSchema>;

export const gigDealSchema = z.object({
  dealType: z.enum(keys(dealTypes)),
  fee: z.number().nullable(),
  doorPercent: z.number().nullable(),
  costs: z.number().nullable(),
  rent: z.number().nullable(),
  deposit: z.number().nullable(),
  ticketPresale: z.number().nullable(),
  ticketDoor: z.number().nullable(),
  expectedAttendance: z.number().nullable(),
  invoiceStatus: z.enum(keys(invoiceStatuses)),
  gemaReported: z.boolean(),
  dealNotes: z.string(),
  presaleLinks: z.array(presaleLinkSchema),
});

export type GigDeal = z.output<typeof gigDealSchema>;

export const gigTravelSchema = z.object({
  distanceKm: z.number().nullable(),
  durationMin: z.number().nullable(),
  returnKm: z.number().nullable(),
  returnMin: z.number().nullable(),
  people: z.number().nullable(),
  petrolPrice: z.number().nullable(),
  dieselPrice: z.number().nullable(),
  tolls: z.number().nullable(),
  cars: z.array(carSchema),
});

export type GigTravel = z.output<typeof gigTravelSchema>;

export const soundEngineerSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.string(),
});

export type SoundEngineer = z.output<typeof soundEngineerSchema>;

export const backlineItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  provider: z.enum(keys(backlineProviders)),
  note: z.string(),
});

export type BacklineItem = z.output<typeof backlineItemSchema>;

export const gigTechSchema = z.object({
  soundEngineer: soundEngineerSchema.nullable(),
  houseEngineer: z.boolean(),
  riderSent: z.boolean(),
  stagePlotSent: z.boolean(),
  inputListSent: z.boolean(),
  techNotes: z.string(),
  backline: z.array(backlineItemSchema),
});

export type GigTech = z.output<typeof gigTechSchema>;

export const gigHospitalitySchema = z.object({
  catering: z.boolean(),
  drinks: z.string(),
  buyout: z.number().nullable(),
  hospitalityNotes: z.string(),
});

export type GigHospitality = z.output<typeof gigHospitalitySchema>;

export const gigAccommodationSchema = z.object({
  accommodationType: z.enum(keys(accommodationTypes)),
  accommodationName: z.string(),
  accommodationAddress: z.string(),
  accommodationLink: z.string(),
  beds: z.number().nullable(),
  checkIn: z.string(),
  breakfast: z.boolean(),
  accommodationPaid: z.boolean(),
  accommodationNotes: z.string(),
});

export type GigAccommodation = z.output<typeof gigAccommodationSchema>;

export const gigDetailSchema = z.object({
  id: z.string(),
  basics: gigBasicsSchema,
  venue: venueSchema.nullable(),
  tourLeg: tourLegSchema.nullable(),
  timetable: z.array(timetableEntrySchema),
  lineup: z.array(supportActSchema),
  contacts: z.array(gigContactSchema),
  deal: gigDealSchema,
  travel: gigTravelSchema,
  tech: gigTechSchema,
  hospitality: gigHospitalitySchema,
  accommodation: gigAccommodationSchema,
});

export type GigDetail = z.output<typeof gigDetailSchema>;
