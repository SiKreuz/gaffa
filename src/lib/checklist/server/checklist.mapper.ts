import type { Models, Scalars } from "#lib/server/db.js";

import { checklistItemSchema, checklistTemplateItemSchema } from "../checklist.types";
import type { ChecklistItem, ChecklistTemplateItem } from "../checklist.types";

type ChecklistItemRow = Scalars<Models.ChecklistItem> & {
  doneBy: Pick<Scalars<Models.User>, "name"> | null;
};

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

export function toChecklistItem(row: ChecklistItemRow): ChecklistItem {
  return checklistItemSchema.parse({
    id: row.id,
    label: row.label,
    dueOffsetDays: row.dueOffsetDays,
    check: row.check,
    done: row.doneAt !== null,
    doneBy: row.doneBy?.name ?? null,
  });
}
