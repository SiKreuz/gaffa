import { z } from "zod";

import { checklistChecks } from "#lib/enums.js";
import { checklistItemIdSchema, checklistTemplateItemIdSchema, gigIdSchema } from "#lib/ids.js";

export const linkedChecks = ["invoice", "paid", "rentPaid", "gema"] as const;

export type LinkedCheck = (typeof linkedChecks)[number];

const derivedHints = [
  "dealIncomplete",
  "noTechContact",
  "noSoundEngineer",
  "getInAndShowMissing",
  "showMissing",
  "getInMissing",
  "noSongs",
  "noAccommodation",
  "peopleWithoutBed",
  "noCar",
] as const;

export type DerivedHint = (typeof derivedHints)[number];

const checkSections = [
  "deal",
  "contacts",
  "tech",
  "timetable",
  "setlist",
  "accommodation",
  "travel",
] as const;

export const checkSectionSchema = z.enum(checkSections);

export type CheckSection = z.output<typeof checkSectionSchema>;

const checkLinkSchema = z.object({
  hint: z.enum(derivedHints),
  section: checkSectionSchema,
});

export type CheckLink = z.output<typeof checkLinkSchema>;

export const checklistTemplateItemSchema = z.object({
  id: checklistTemplateItemIdSchema,
  label: z.string(),
  dueOffsetDays: z.number().int().nullable(),
  check: z.enum(checklistChecks).nullable(),
});

export type ChecklistTemplateItem = z.output<typeof checklistTemplateItemSchema>;

export const checklistItemSchema = z.object({
  id: checklistItemIdSchema,
  label: z.string(),
  dueOffsetDays: z.number().int().nullable(),
  check: z.enum(checklistChecks).nullable(),
  done: z.boolean(),
  doneBy: z.string().nullable(),
});

export type ChecklistItem = z.output<typeof checklistItemSchema>;

export const gigTasksSchema = z.object({
  open: z.number().int(),
  done: z.number().int(),
  total: z.number().int(),
  level: z.enum(["overdue", "soon"]).nullable(),
  next: z.object({ label: z.string(), dueDate: z.string() }).nullable(),
});

export type GigTasks = z.output<typeof gigTasksSchema>;

export const taskLevels = ["overdue", "soon", "later"] as const;

export type TaskLevel = (typeof taskLevels)[number];

export const openTaskSchema = checklistItemSchema.extend({
  kind: z.enum(["manual", "linked", "derived"]),
  dueDate: z.string().nullable(),
  level: z.enum(taskLevels),
  effect: z.enum(linkedChecks).nullable(),
  link: checkLinkSchema.nullable(),
  gig: z.object({
    id: gigIdSchema,
    title: z.string(),
    date: z.string(),
    city: z.string().nullable(),
  }),
});

export type OpenTask = z.output<typeof openTaskSchema>;

export const dueSummarySchema = z.object({
  overdue: z.number().int(),
  soon: z.number().int(),
  next: z.object({ label: z.string(), gigTitle: z.string(), dueDate: z.string() }).nullable(),
});

export type DueSummary = z.output<typeof dueSummarySchema>;
