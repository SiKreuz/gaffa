import { z } from "zod";

import { dealTypes, requestOutcomes, requestTargets } from "#lib/enums.js";
import type { RequestTarget } from "#lib/enums.js";
import {
  isoDate,
  jsonList,
  number,
  oneOf,
  optionalId,
  text,
  validationMessage,
} from "#lib/forms.js";
import { statusChangeInputSchema } from "#lib/gig/gig.schema.js";
import {
  actIdSchema,
  contactIdSchema,
  festivalIdSchema,
  gigIdSchema,
  venueIdSchema,
} from "#lib/ids.js";
import type { VenueId } from "#lib/ids.js";

import { defaultFollowUpWeeks, followUpWeeks, venueYesNexts } from "./booking";

export const closeRequestInputSchema = z.object({
  outcome: oneOf(requestOutcomes),
  note: text(5000),
});

export type CloseRequestInput = z.output<typeof closeRequestInputSchema>;

export const followUpInputSchema = z.object({ followUpOn: isoDate });

const requestDate = z.object({ date: isoDate, venueId: venueIdSchema.nullable().default(null) });

export type RequestDate = z.output<typeof requestDate>;

const distinct = (rows: readonly RequestDate[]) =>
  new Set(rows.map((row) => row.date)).size === rows.length;
const maxDates = 20;

function datesFor(to: RequestTarget, venueId: VenueId | null, rows: RequestDate[]): RequestDate[] {
  if (to === "festival") {
    return [];
  }
  return to === "act" ? rows : rows.map((row) => ({ ...row, venueId }));
}

export const newRequestInputSchema = z
  .object({
    to: oneOf(requestTargets).default("venue"),
    title: text(200),
    venueId: optionalId(venueIdSchema),
    actId: optionalId(actIdSchema),
    festivalId: optionalId(festivalIdSchema),
    contactId: optionalId(contactIdSchema),
    dates: jsonList(requestDate)
      .refine((rows) => rows.length <= maxDates, validationMessage("tooManyDates"))
      .refine(distinct, validationMessage("duplicateDate")),
    dealType: oneOf(dealTypes).default("fixedFee"),
    fee: number,
    followUpWeeks: z
      .string()
      .default(String(defaultFollowUpWeeks))
      .transform(Number)
      .pipe(z.literal(followUpWeeks)),
    note: text(5000),
  })
  .refine((request) => request.to !== "venue" || request.venueId !== null, {
    message: validationMessage("venueRequired"),
    path: ["venueId"],
  })
  .refine((request) => request.to !== "act" || request.actId !== null, {
    message: validationMessage("actRequired"),
    path: ["actId"],
  })
  .refine((request) => request.to !== "festival" || request.festivalId !== null, {
    message: validationMessage("festivalRequired"),
    path: ["festivalId"],
  })
  .refine((request) => request.to === "festival" || request.dates.length > 0, {
    message: validationMessage("dateRequired"),
    path: ["dates"],
  })
  .transform((request) => {
    const toVenue = request.to === "venue";
    const toFestival = request.to === "festival";
    return {
      ...request,
      venueId: toVenue ? request.venueId : null,
      actId: request.to === "act" ? request.actId : null,
      festivalId: toFestival ? request.festivalId : null,
      dates: datesFor(request.to, request.venueId, request.dates),
    };
  });

export type NewRequestInput = z.output<typeof newRequestInputSchema>;

const withdraw = jsonList(gigIdSchema);

export const venueYesInputSchema = z.object({
  next: oneOf(venueYesNexts),
  days: jsonList(isoDate),
  withdraw,
});

export type VenueYesInput = z.output<typeof venueYesInputSchema>;

export const confirmInputSchema = statusChangeInputSchema.extend({ withdraw });
