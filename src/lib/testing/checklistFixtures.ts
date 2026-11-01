import { faker } from "@faker-js/faker";

import { checklistTemplateItemSchema } from "#lib/checklist/checklist.types.js";
import type { ChecklistTemplateItem } from "#lib/checklist/checklist.types.js";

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
