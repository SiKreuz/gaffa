import { z } from "zod";

import { checklistChecks } from "#lib/enums.js";

export const linkedChecks = ["invoice", "rentPaid", "gema"] as const;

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

export type CheckSection = (typeof checkSections)[number];

const checkLinkSchema = z.object({
  hint: z.enum(derivedHints),
  section: z.enum(checkSections),
});

export type CheckLink = z.output<typeof checkLinkSchema>;

export const checklistTemplateItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  dueOffsetDays: z.number().int().nullable(),
  check: z.enum(checklistChecks).nullable(),
});

export type ChecklistTemplateItem = z.output<typeof checklistTemplateItemSchema>;

export const checklistItemSchema = z.object({
  id: z.string(),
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

export const dueItemSchema = checklistItemSchema.extend({
  kind: z.enum(["manual", "linked", "derived"]),
  dueDate: z.string(),
  effect: z.enum(linkedChecks).nullable(),
  link: checkLinkSchema.nullable(),
});

export type DueItem = z.output<typeof dueItemSchema>;

const taskLevels = ["overdue", "soon", "later"] as const;

export type TaskLevel = (typeof taskLevels)[number];

export const openTaskSchema = checklistItemSchema.extend({
  kind: z.enum(["manual", "linked", "derived"]),
  dueDate: z.string().nullable(),
  level: z.enum(taskLevels),
  effect: z.enum(linkedChecks).nullable(),
  link: checkLinkSchema.nullable(),
  gig: z.object({ id: z.string(), title: z.string(), date: z.string() }),
});

export type OpenTask = z.output<typeof openTaskSchema>;

export const dueTasksSchema = z.object({
  overdue: z.number().int(),
  soon: z.number().int(),
  later: z.number().int(),
  groups: z.array(
    z.object({
      gigId: z.string(),
      title: z.string(),
      date: z.string(),
      items: z.array(dueItemSchema),
    }),
  ),
});

export type DueTasks = z.output<typeof dueTasksSchema>;
