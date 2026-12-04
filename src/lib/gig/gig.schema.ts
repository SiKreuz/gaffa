import { z } from "zod";

import { roles } from "#lib/contact/contact.schema.js";
import { gigStatuses, gigTypes, timetableKinds } from "#lib/enums.js";
import type { GigStatus } from "#lib/enums.js";
import {
  isoDate,
  jsonList,
  money,
  oneOf,
  optionalId,
  required,
  text,
  time,
  validationMessage,
} from "#lib/forms.js";
import {
  actIdSchema,
  contactIdSchema,
  festivalIdSchema,
  tourIdSchema,
  venueIdSchema,
} from "#lib/ids.js";

import { inTimetableOrder } from "./daysheet";

const answerByDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value))
  .pipe(isoDate.nullable());

const answerBy = answerByDate.optional();

const dayOpen = z
  .enum(["", "on"])
  .transform((value) => value === "on")
  .optional();

export const answerByInputSchema = z.object({ answerBy: answerByDate });

const answerByAfterGig = {
  message: validationMessage("afterGig"),
  path: ["answerBy"],
  when: ({ issues }: { issues: readonly unknown[] }) => issues.length === 0,
};

const notAfterGig = (gig: { date: string; answerBy?: string | null }) =>
  gig.answerBy === undefined || gig.answerBy === null || gig.answerBy <= gig.date;

const importedGigStatuses = ["pending", "confirmed"] as const;

export const importGigInputSchema = z
  .object({
    title: text(200),
    date: isoDate,
    venueId: optionalId(venueIdSchema),
    status: oneOf(importedGigStatuses).default("pending"),
    answerBy,
  })
  .refine((gig) => gig.title !== "" || gig.venueId !== null, {
    message: validationMessage("venueOrName"),
    path: ["venueId"],
    when: ({ issues }) => issues.length === 0,
  })
  .transform((gig) => (gig.status === "pending" ? gig : { ...gig, answerBy: null }))
  .refine(notAfterGig, answerByAfterGig);

export type ImportGigInput = z.output<typeof importGigInputSchema>;

export const gigBasicsInputSchema = z
  .object({
    title: required("nameRequired"),
    date: isoDate,
    type: oneOf(gigTypes),
    venueId: optionalId(venueIdSchema),
    tourId: optionalId(tourIdSchema),
    headlinerId: optionalId(actIdSchema),
    festivalId: optionalId(festivalIdSchema),
    dayOpen,
    notes: text(5000),
    answerBy,
  })
  .refine(notAfterGig, answerByAfterGig);

export type GigBasicsInput = z.output<typeof gigBasicsInputSchema>;

export const statusChangeInputSchema = z.object({ reason: text(5000) });

const timetableEntryInputSchema = z.object({
  kind: oneOf(timetableKinds),
  start: time,
  end: time,
  label: text(200),
  fixed: z.boolean(),
});

export type TimetableEntryInput = z.output<typeof timetableEntryInputSchema>;

export const timetableInputSchema = z.object({
  entries: jsonList(timetableEntryInputSchema).transform(inTimetableOrder),
});

const supportActInputSchema = z.object({
  actId: required("actRequired").pipe(actIdSchema),
  stageTime: time,
  sharesBackline: z.boolean(),
  fee: money,
});

export type SupportActInput = z.output<typeof supportActInputSchema>;

export const lineupInputSchema = z.object({ acts: jsonList(supportActInputSchema) });

export const linkContactInputSchema = z.object({
  contactId: required("contactRequired").pipe(contactIdSchema),
  roles,
});

export type LinkContactInput = z.output<typeof linkContactInputSchema>;

const gigStatusSchema = z.enum(gigStatuses);

export function statusFilter(param: string | null): GigStatus | null {
  const result = gigStatusSchema.safeParse(param);
  return result.success ? result.data : null;
}
