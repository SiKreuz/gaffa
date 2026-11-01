import { faker } from "@faker-js/faker";

import {
  checklistItemSchema,
  checklistTemplateItemSchema,
} from "#lib/checklist/checklist.types.js";
import type { ChecklistItem, ChecklistTemplateItem } from "#lib/checklist/checklist.types.js";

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
