import { z } from "zod";

import { defaultFollowUpWeeks, followUpWeeks } from "#lib/booking/booking.js";
import { distinct, maxDates, requestDate } from "#lib/booking/booking.schema.js";
import type { RequestDate } from "#lib/booking/booking.schema.js";
import { percent } from "#lib/deal/deal.schema.js";
import { dealTypes, requestTargets } from "#lib/enums.js";
import type { GigType, RequestTarget } from "#lib/enums.js";
import {
  isoDate,
  jsonList,
  number,
  oneOf,
  optionalId,
  text,
  validationMessage,
} from "#lib/forms.js";
import {
  actIdSchema,
  contactIdSchema,
  festivalIdSchema,
  tourIdSchema,
  venueIdSchema,
} from "#lib/ids.js";

export const newGigStages = ["requested", "pending", "confirmed"] as const;
export type NewGigStage = (typeof newGigStages)[number];

const answerBy = z
  .string()
  .trim()
  .default("")
  .transform((value) => (value === "" ? null : value))
  .pipe(isoDate.nullable());

const fields = z.object({
  stage: oneOf(newGigStages),
  to: oneOf(requestTargets).default("venue"),
  title: text(200),
  venueId: optionalId(venueIdSchema),
  actId: optionalId(actIdSchema),
  festivalId: optionalId(festivalIdSchema),
  contactId: optionalId(contactIdSchema),
  tourId: optionalId(tourIdSchema),
  dates: jsonList(requestDate)
    .refine((rows) => rows.length <= maxDates, validationMessage("tooManyDates"))
    .refine(distinct, validationMessage("duplicateDate")),
  dealType: oneOf(dealTypes).default("fixedFee"),
  fee: number,
  doorPercent: percent,
  rent: number,
  followUpWeeks: z
    .string()
    .default(String(defaultFollowUpWeeks))
    .transform(Number)
    .pipe(z.literal(followUpWeeks)),
  answerBy,
  note: text(5000),
});

type Fields = z.output<typeof fields>;

export const openFestivalDay = ({ stage, to }: { stage: NewGigStage; to: RequestTarget }) =>
  stage === "requested" && to === "festival";

const firstDate = (rows: readonly RequestDate[]) =>
  rows.map((row) => row.date).toSorted()[0] ?? null;

export function gigType(to: RequestTarget): GigType {
  if (to === "act") {
    return "support";
  }
  return to === "festival" ? "festival" : "club";
}

function datesFor({ to, venueId, dates }: Pick<Fields, "to" | "venueId" | "dates">): RequestDate[] {
  if (to === "festival") {
    return dates.map((row) => ({ ...row, venueId: null }));
  }
  return to === "act" ? dates : dates.map((row) => ({ ...row, venueId }));
}

function answerByOf({ stage, answerBy: date }: Pick<Fields, "stage" | "answerBy">): string | null {
  return stage === "pending" ? date : null;
}

export const newGigInputSchema = fields
  .refine((gig) => gig.to !== "venue" || gig.venueId !== null, {
    message: validationMessage("venueRequired"),
    path: ["venueId"],
  })
  .refine((gig) => gig.to !== "act" || gig.actId !== null, {
    message: validationMessage("actRequired"),
    path: ["actId"],
  })
  .refine((gig) => gig.to !== "festival" || gig.festivalId !== null, {
    message: validationMessage("festivalRequired"),
    path: ["festivalId"],
  })
  .refine((gig) => openFestivalDay(gig) || gig.dates.length > 0, {
    message: validationMessage("dateRequired"),
    path: ["dates"],
  })
  .refine((gig) => gig.stage !== "confirmed" || gig.dates.length <= 1, {
    message: validationMessage("oneDateOnly"),
    path: ["dates"],
  })
  .refine(
    (gig) => {
      const earliest = firstDate(gig.dates);
      return answerByOf(gig) === null || earliest === null || (gig.answerBy ?? "") <= earliest;
    },
    { message: validationMessage("afterGig"), path: ["answerBy"] },
  )
  .transform((gig) => ({
    ...gig,
    type: gigType(gig.to),
    venueId: gig.to === "venue" ? gig.venueId : null,
    actId: gig.to === "act" ? gig.actId : null,
    festivalId: gig.to === "festival" ? gig.festivalId : null,
    tourId: gig.stage === "requested" ? null : gig.tourId,
    dates: openFestivalDay(gig) ? [] : datesFor(gig),
    answerBy: answerByOf(gig),
  }));

export type NewGigInput = z.output<typeof newGigInputSchema>;
