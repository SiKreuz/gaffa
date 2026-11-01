import { z } from "zod";

import { checklistChecks, keys } from "#lib/labels.js";

export const checklistTemplateItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  dueOffsetDays: z.number().int().nullable(),
  check: z.enum(keys(checklistChecks)).nullable(),
});

export type ChecklistTemplateItem = z.output<typeof checklistTemplateItemSchema>;
