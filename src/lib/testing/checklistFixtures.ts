import { faker } from "@faker-js/faker";

import {
  checklistItemSchema,
  checklistTemplateItemSchema,
  dueItemSchema,
  gigTasksSchema,
  openTaskSchema,
} from "#lib/checklist/checklist.types.js";
import type {
  ChecklistItem,
  ChecklistTemplateItem,
  DueItem,
  GigTasks,
  OpenTask,
} from "#lib/checklist/checklist.types.js";

export const buildChecklistTemplateItem = (
  overrides: Partial<ChecklistTemplateItem> = {},
): ChecklistTemplateItem =>
  checklistTemplateItemSchema.parse({
    id: faker.string.uuid(),
    label: faker.lorem.words(3),
    dueOffsetDays: faker.number.int({ min: -60, max: 14 }),
    check: null,
    ...overrides,
  });

export const buildChecklistItem = (overrides: Partial<ChecklistItem> = {}): ChecklistItem =>
  checklistItemSchema.parse({
    id: faker.string.uuid(),
    label: faker.lorem.words(3),
    dueOffsetDays: faker.number.int({ min: -60, max: 14 }),
    check: null,
    done: false,
    doneBy: null,
    ...overrides,
  });

export const buildDueItem = (overrides: Partial<DueItem> = {}): DueItem =>
  dueItemSchema.parse({
    ...buildChecklistItem(),
    kind: "manual",
    dueDate: faker.date.soon().toISOString().slice(0, 10),
    effect: null,
    link: null,
    ...overrides,
  });

export const buildOpenTask = (overrides: Partial<OpenTask> = {}): OpenTask =>
  openTaskSchema.parse({
    ...buildChecklistItem(),
    kind: "manual",
    dueDate: faker.date.soon().toISOString().slice(0, 10),
    level: "soon",
    effect: null,
    link: null,
    gig: {
      id: faker.string.uuid(),
      title: faker.company.name(),
      date: faker.date.future().toISOString().slice(0, 10),
    },
    ...overrides,
  });

export const buildGigTasks = (overrides: Partial<GigTasks> = {}): GigTasks =>
  gigTasksSchema.parse({
    open: 3,
    done: 9,
    total: 12,
    level: null,
    next: { label: faker.lorem.words(3), dueDate: faker.date.soon().toISOString().slice(0, 10) },
    ...overrides,
  });
