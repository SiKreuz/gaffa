import { setGemaReported, setInvoiceStatus } from "#lib/deal/server/deal.service.js";
import type { InvoiceStatus } from "#lib/enums.js";
import { hasGig } from "#lib/gig/server/gig.service.js";
import { checklistItemIdSchema, gigIdSchema } from "#lib/ids.js";
import type { ChecklistItemId, GigId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { orderItems } from "../checklist";
import type { ChecklistInput, ChecklistItemInput } from "../checklist.schema";
import type { ChecklistItem, LinkedCheck } from "../checklist.types";
import { applies, isLinked, kindOf, removable } from "../checks";
import { toChecklistItem } from "./checklist.mapper";
import { copyChecklistTemplate } from "./checklist.service";

export type ToggleResult = "toggled" | "notFound" | "notTickable";

type Toggle = { id: ChecklistItemId; done: boolean; userId: UserId };

export async function getChecklist(db: Reader, gigId: GigId): Promise<ChecklistItem[]> {
  const rows = await db.orm.ChecklistItem.where({ gigId })
    .include("doneBy", (user) => user.select("name"))
    .all();
  return orderItems(rows).map((row) => toChecklistItem(row));
}

export function addChecklistItem(
  db: Db,
  gigId: GigId,
  input: ChecklistItemInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    const positions = await tx.orm.ChecklistItem.where({ gigId }).select("position").all();
    const position = Math.max(-1, ...positions.map((row) => row.position)) + 1;
    await tx.orm.ChecklistItem.create({
      id: newId(checklistItemIdSchema),
      gigId,
      position,
      ...input,
    });
    return true;
  });
}

export function updateChecklist(db: Db, gigId: GigId, input: ChecklistInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    const rows = await tx.orm.ChecklistItem.where({ gigId }).select("id", "check").all();
    const existing = rows.map((row) => ({ ...row, id: checklistItemIdSchema.parse(row.id) }));
    const ids = new Set(existing.map((row) => row.id));
    if (input.items.some((item) => !ids.has(item.id))) {
      return false;
    }
    const kept = new Set(input.items.map((item) => item.id));
    const removed = existing.filter(({ id, check }) => !kept.has(id) && removable(check));
    await Promise.all([
      ...removed.map(({ id }) => tx.orm.ChecklistItem.where({ id }).deleteFirst()),
      ...input.items.map(({ id, label, dueOffsetDays }) =>
        tx.orm.ChecklistItem.where({ id }).updateFirst({ label, dueOffsetDays }),
      ),
    ]);
    return true;
  });
}

export type RemoveResult = "removed" | "gone" | "linked";

export function removeChecklistItem(
  db: Db,
  gigId: GigId,
  id: ChecklistItemId,
): Promise<RemoveResult> {
  return transaction(db, async (tx) => {
    const item = await tx.orm.ChecklistItem.where({ id, gigId }).select("check").first();
    if (item === null) {
      return "gone";
    }
    if (!removable(item.check)) {
      return "linked";
    }
    await tx.orm.ChecklistItem.where({ id }).deleteFirst();
    return "removed";
  });
}

export function applyChecklistTemplate(db: Db, gigId: GigId): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    const existing = await tx.orm.ChecklistItem.where({ gigId }).select("id").first();
    if (existing === null) {
      await copyChecklistTemplate(tx, gigId);
    }
    return true;
  });
}

const invoiceStatusWhen: Record<
  Exclude<LinkedCheck, "gema">,
  Record<"done" | "undone", InvoiceStatus>
> = {
  invoice: { done: "invoiced", undone: "open" },
  paid: { done: "paid", undone: "invoiced" },
  rentPaid: { done: "paid", undone: "open" },
};

async function writeLinkedField(tx: Tx, gigId: GigId, check: LinkedCheck, done: boolean) {
  if (check === "gema") {
    await setGemaReported(tx, gigId, done);
    return;
  }
  await setInvoiceStatus(tx, gigId, invoiceStatusWhen[check][done ? "done" : "undone"]);
}

export function toggleChecklistItem(db: Db, { id, done, userId }: Toggle): Promise<ToggleResult> {
  return transaction(db, async (tx) => {
    const item = await tx.orm.ChecklistItem.where({ id }).first();
    if (item === null) {
      return "notFound";
    }
    const gig = await tx.orm.Gig.where({ id: item.gigId }).select("dealType").first();
    if (gig === null) {
      return "notFound";
    }
    if (kindOf(item.check) === "derived" || !applies(item.check, gig.dealType)) {
      return "notTickable";
    }
    if (item.check !== null && isLinked(item.check)) {
      await writeLinkedField(tx, gigIdSchema.parse(item.gigId), item.check, done);
      return "toggled";
    }
    await tx.orm.ChecklistItem.where({ id }).updateFirst(
      done ? { doneAt: now(), doneById: userId } : { doneAt: null, doneById: null },
    );
    return "toggled";
  });
}
