import { z } from "zod";

import { checklistChecks, keys } from "#lib/labels.js";

export const checklistTemplateItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  dueOffsetDays: z.number().int().nullable(),
  check: z.enum(keys(checklistChecks)).nullable(),
});

export type ChecklistTemplateItem = z.output<typeof checklistTemplateItemSchema>;

export const checklistItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  dueOffsetDays: z.number().int().nullable(),
  check: z.enum(keys(checklistChecks)).nullable(),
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
  note: z.string().nullable(),
  link: z.object({ text: z.string(), section: z.string() }).nullable(),
});

export type DueItem = z.output<typeof dueItemSchema>;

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
