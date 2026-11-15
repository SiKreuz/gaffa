import { z } from "zod";

import { roles } from "#lib/contact/contact.schema.js";
import { gigStatuses, gigTypes, timetableKinds } from "#lib/enums.js";
import type { GigStatus } from "#lib/enums.js";
import {
  isoDate,
  jsonList,
  link,
  oneOf,
  optionalId,
  required,
  text,
  time,
  validationMessage,
} from "#lib/forms.js";

const answerByDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? null : value))
  .pipe(isoDate.nullable());

const answerBy = answerByDate.optional();

export const answerByInputSchema = z.object({ answerBy: answerByDate });

const answerByAfterGig = {
  message: validationMessage("answerByAfterGig"),
  path: ["answerBy"],
  when: ({ issues }: { issues: readonly unknown[] }) => issues.length === 0,
};

const notAfterGig = (gig: { date: string; answerBy?: string | null }) =>
  gig.answerBy === undefined || gig.answerBy === null || gig.answerBy <= gig.date;

const newGigStatuses = ["pending", "confirmed"] as const;

export const newGigInputSchema = z
  .object({
    title: text(200),
    date: isoDate,
    venueName: text(200),
    status: oneOf(newGigStatuses).default("pending"),
    answerBy,
  })
  .refine((gig) => gig.title !== "" || gig.venueName !== "", {
    message: validationMessage("venueOrName"),
    path: ["venueName"],
    when: ({ issues }) => issues.length === 0,
  })
  .transform((gig) => (gig.status === "confirmed" ? { ...gig, answerBy: null } : gig))
  .refine(notAfterGig, answerByAfterGig);

export type NewGigInput = z.output<typeof newGigInputSchema>;

export const gigBasicsInputSchema = z
  .object({
    title: required("nameRequired"),
    date: isoDate,
    type: oneOf(gigTypes),
    venueId: optionalId,
    tourId: optionalId,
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

export const timetableInputSchema = z.object({ entries: jsonList(timetableEntryInputSchema) });

const supportActInputSchema = z.object({
  name: required("nameMissing"),
  link,
  contact: text(500),
  stageTime: time,
  sharesBackline: z.boolean(),
});

export type SupportActInput = z.output<typeof supportActInputSchema>;

export const lineupInputSchema = z.object({ acts: jsonList(supportActInputSchema) });

export const linkContactInputSchema = z.object({
  contactId: required("contactRequired"),
  roles,
});

export type LinkContactInput = z.output<typeof linkContactInputSchema>;

const gigStatusSchema = z.enum(gigStatuses);

export function statusFilter(param: string | null): GigStatus | null {
  const result = gigStatusSchema.safeParse(param);
  return result.success ? result.data : null;
}

const gigViewSchema = z.enum(["list", "calendar"]);

export type GigView = z.output<typeof gigViewSchema>;

export function gigView(param: string | null): GigView {
  const result = gigViewSchema.safeParse(param);
  return result.success ? result.data : "list";
}
