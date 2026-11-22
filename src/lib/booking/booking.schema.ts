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
    venueName: text(200),
    actName: text(200),
    contactId: optionalId,
    dates: jsonList(isoDate)
      .pipe(
        z
          .array(z.string())
          .min(1, validationMessage("dateRequired"))
          .max(maxDates, validationMessage("tooManyDates")),
      )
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
  .refine((request) => request.to !== "venue" || request.venueName !== "", {
    message: validationMessage("venueRequired"),
    path: ["venueName"],
  })
  .refine((request) => request.to !== "act" || request.actName !== "", {
    message: validationMessage("actRequired"),
    path: ["actName"],
  })
  .transform((request) => (request.to === "act" ? request : { ...request, actName: "" }));

export type NewRequestInput = z.output<typeof newRequestInputSchema>;

const withdraw = jsonList(z.uuid());

export const venueYesInputSchema = z.object({ next: oneOf(venueYesNexts), withdraw });

export type VenueYesInput = z.output<typeof venueYesInputSchema>;

export const confirmInputSchema = statusChangeInputSchema.extend({ withdraw });
