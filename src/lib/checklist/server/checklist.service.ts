import { checklistItemIdSchema, checklistTemplateItemIdSchema } from "#lib/ids.js";
import type { GigId } from "#lib/ids.js";
import { positioned, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { orderItems } from "../checklist";
import type { ChecklistTemplateInput } from "../checklist.schema";
import type { ChecklistTemplateItem } from "../checklist.types";
import { toChecklistTemplateItem } from "./checklist.mapper";

export async function listChecklistTemplate(db: Reader): Promise<ChecklistTemplateItem[]> {
  const rows = await db.orm.ChecklistTemplateItem.all();
  return orderItems(rows).map((row) => toChecklistTemplateItem(row));
}

export async function updateChecklistTemplate(
  db: Db,
  input: ChecklistTemplateInput,
): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.ChecklistTemplateItem.where((item) => item.position.gte(0)).deleteAll();
    await tx.orm.ChecklistTemplateItem.createAndCount(
      positioned(checklistTemplateItemIdSchema, {}, input.items),
    );
  });
}

export async function copyChecklistTemplate(tx: Tx, gigId: GigId): Promise<void> {
  const template = orderItems(await tx.orm.ChecklistTemplateItem.all());
  await tx.orm.ChecklistItem.createAndCount(
    positioned(
      checklistItemIdSchema,
      { gigId },
      template.map(({ label, dueOffsetDays, check }) => ({ label, dueOffsetDays, check })),
    ),
  );
}
