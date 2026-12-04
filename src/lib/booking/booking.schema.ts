import { z } from "zod";

import { requestOutcomes } from "#lib/enums.js";
import { isoDate, jsonList, oneOf, text } from "#lib/forms.js";
import { statusChangeInputSchema } from "#lib/gig/gig.schema.js";
import { gigIdSchema, venueIdSchema } from "#lib/ids.js";

import { venueYesNexts } from "./booking";

export const closeRequestInputSchema = z.object({
  outcome: oneOf(requestOutcomes),
  note: text(5000),
});

export type CloseRequestInput = z.output<typeof closeRequestInputSchema>;

export const followUpInputSchema = z.object({ followUpOn: isoDate });

export const requestDate = z.object({
  date: isoDate,
  venueId: venueIdSchema.nullable().default(null),
});

export type RequestDate = z.output<typeof requestDate>;

export const distinct = (rows: readonly RequestDate[]) =>
  new Set(rows.map((row) => row.date)).size === rows.length;
export const maxDates = 20;

const withdraw = jsonList(gigIdSchema);

export const venueYesInputSchema = z.object({
  next: oneOf(venueYesNexts),
  days: jsonList(isoDate),
  withdraw,
});

export type VenueYesInput = z.output<typeof venueYesInputSchema>;

export const confirmInputSchema = statusChangeInputSchema.extend({ withdraw });
