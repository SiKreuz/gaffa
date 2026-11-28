import { z } from "zod";

import { dealTypes, requestOutcomes, requestTargets } from "#lib/enums.js";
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

import { defaultFollowUpWeeks, followUpWeeks, venueYesNexts } from "./booking";

export const closeRequestInputSchema = z.object({
  outcome: oneOf(requestOutcomes),
  note: text(5000),
});

export type CloseRequestInput = z.output<typeof closeRequestInputSchema>;

const distinct = (dates: readonly string[]) => new Set(dates).size === dates.length;
const maxDates = 20;

export const newRequestInputSchema = z
  .object({
    to: oneOf(requestTargets).default("venue"),
    title: text(200),
    venueId: optionalId,
    actId: optionalId,
    festivalId: optionalId,
    contactId: optionalId,
    dates: jsonList(isoDate)
      .pipe(z.array(z.string()).max(maxDates, validationMessage("tooManyDates")))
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
    const toFestival = request.to === "festival";
    return {
      ...request,
      venueId: toFestival ? null : request.venueId,
      actId: request.to === "act" ? request.actId : null,
      festivalId: toFestival ? request.festivalId : null,
      dates: toFestival ? [] : request.dates,
    };
  });

export type NewRequestInput = z.output<typeof newRequestInputSchema>;

const withdraw = jsonList(z.uuid());

export const venueYesInputSchema = z.object({
  next: oneOf(venueYesNexts),
  days: jsonList(isoDate),
  withdraw,
});

export type VenueYesInput = z.output<typeof venueYesInputSchema>;

export const confirmInputSchema = statusChangeInputSchema.extend({ withdraw });
