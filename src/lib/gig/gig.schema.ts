import { z } from "zod";

import { roles } from "#lib/contact/contact.schema.js";
import {
  isoDate,
  jsonList,
  oneOf,
  optionalId,
  required,
  text,
  time,
  validationMessage,
} from "#lib/forms.js";
import { gigStatuses, gigTypes, keys, timetableKinds } from "#lib/labels.js";
import type { GigStatus } from "#lib/labels.js";

export const newGigInputSchema = z
  .object({
    title: text(200),
    date: isoDate,
    status: oneOf(gigStatuses),
    venueName: text(200),
  })
  .refine((gig) => gig.title !== "" || gig.venueName !== "", {
    message: validationMessage("venueOrName"),
    path: ["venueName"],
    when: ({ issues }) => issues.length === 0,
  });

export const gigBasicsInputSchema = z.object({
  title: required("nameRequired"),
  date: isoDate,
  status: oneOf(gigStatuses),
  type: oneOf(gigTypes),
  venueId: optionalId,
  tourId: optionalId,
  notes: text(5000),
});

export type GigBasicsInput = z.output<typeof gigBasicsInputSchema>;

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
  link: text(500),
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

const gigStatusSchema = z.enum(keys(gigStatuses));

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
