import { z } from "zod";

import { dealTypes, gigStatuses, invoiceStatuses, routeProblems } from "#lib/enums.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import { carSchema } from "#lib/travel/car.types.js";
import { travelDefaultsSchema } from "#lib/travel/travel.types.js";
import { venueSummarySchema } from "#lib/venue/venue.types.js";

export const tourSchema = z.object({
  id: tourIdSchema,
  name: z.string(),
});

export type Tour = z.output<typeof tourSchema>;

export const tourSummarySchema = tourSchema.extend({
  gigCount: z.number(),
  start: z.string().nullable(),
  end: z.string().nullable(),
});

export type TourSummary = z.output<typeof tourSummarySchema>;

export const tourStopSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  date: z.string(),
  status: z.enum(gigStatuses),
  invoiceStatus: z.enum(invoiceStatuses),
  dealType: z.enum(dealTypes),
  venue: venueSummarySchema.nullable(),
  distanceKm: z.number().nullable(),
  returnKm: z.number().nullable(),
  routeError: z.enum(routeProblems).nullable(),
  tolls: z.number().nullable(),
  petrolPrice: z.number().nullable(),
  dieselPrice: z.number().nullable(),
  cars: z.array(carSchema),
  ownTravel: z.boolean(),
});

export type TourStop = z.output<typeof tourStopSchema>;

export const tourDetailSchema = tourSchema.extend({
  travel: travelDefaultsSchema,
  stops: z.array(tourStopSchema),
});

export type TourDetail = z.output<typeof tourDetailSchema>;

const legVenueSchema = z.object({ name: z.string(), city: z.string() });

const legOriginSchema = z.object({
  id: gigIdSchema,
  title: z.string(),
  venue: legVenueSchema.nullable(),
});

export const tourLegSchema = z.object({
  tour: tourSchema,
  from: legOriginSchema.nullable(),
  returnsHome: z.boolean(),
  travel: travelDefaultsSchema,
});

export type TourLeg = z.output<typeof tourLegSchema>;
