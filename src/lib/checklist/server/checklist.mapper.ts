import type { Models, Scalars } from "#lib/server/db.js";

import { checklistTemplateItemSchema } from "../checklist.types";
import type { ChecklistTemplateItem } from "../checklist.types";

export function toChecklistTemplateItem(
  row: Scalars<Models.ChecklistTemplateItem>,
): ChecklistTemplateItem {
  return checklistTemplateItemSchema.parse({
    id: row.id,
    label: row.label,
    dueOffsetDays: row.dueOffsetDays,
    check: row.check,
  });
}
