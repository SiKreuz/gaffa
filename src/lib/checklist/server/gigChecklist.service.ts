import { setGemaReported, setInvoiceStatus } from "#lib/deal/server/deal.service.js";
import { hasGig } from "#lib/gig/server/gig.service.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { orderItems } from "../checklist";
import type { ChecklistInput, ChecklistItemInput } from "../checklist.schema";
import type { ChecklistItem } from "../checklist.types";
import { kindOf } from "../checks";
import { toChecklistItem } from "./checklist.mapper";
import { copyChecklistTemplate } from "./checklist.service";

export type ToggleResult = "toggled" | "notFound" | "notTickable";

type Toggle = { id: string; done: boolean; userId: string };

export async function getChecklist(db: Reader, gigId: string): Promise<ChecklistItem[]> {
  const rows = await db.orm.ChecklistItem.where({ gigId })
    .include("doneBy", (user) => user.select("name"))
    .all();
  return orderItems(rows).map((row) => toChecklistItem(row));
}

export function addChecklistItem(
  db: Db,
  gigId: string,
  input: ChecklistItemInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    const positions = await tx.orm.ChecklistItem.where({ gigId }).select("position").all();
    const position = Math.max(-1, ...positions.map((row) => row.position)) + 1;
    await tx.orm.ChecklistItem.create({ id: newId(), gigId, position, ...input });
    return true;
  });
}

export function updateChecklist(db: Db, gigId: string, input: ChecklistInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) {
      return false;
    }
    const existing = await tx.orm.ChecklistItem.where({ gigId }).select("id").all();
    const ids = new Set(existing.map((row) => row.id));
    if (input.items.some((item) => !ids.has(item.id))) {
      return false;
    }
    const kept = new Set(input.items.map((item) => item.id));
    const removed = existing.filter(({ id }) => !kept.has(id));
    await Promise.all([
      ...removed.map(({ id }) => tx.orm.ChecklistItem.where({ id }).delete()),
      ...input.items.map(({ id, label, dueOffsetDays }) =>
        tx.orm.ChecklistItem.where({ id }).update({ label, dueOffsetDays }),
      ),
    ]);
    return true;
  });
}

export function applyChecklistTemplate(db: Db, gigId: string): Promise<boolean> {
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

async function writeLinkedField(tx: Tx, gigId: string, check: string, done: boolean) {
  if (check === "invoice") {
    await setInvoiceStatus(tx, gigId, done ? "invoiced" : "open");
  }
  if (check === "rentPaid") {
    await setInvoiceStatus(tx, gigId, done ? "paid" : "open");
  }
  if (check === "gema") {
    await setGemaReported(tx, gigId, done);
  }
}

export function toggleChecklistItem(db: Db, { id, done, userId }: Toggle): Promise<ToggleResult> {
  return transaction(db, async (tx) => {
    const item = await tx.orm.ChecklistItem.where({ id }).first();
    if (item === null) {
      return "notFound";
    }
    const kind = kindOf(item.check);
    if (kind === "derived") {
      return "notTickable";
    }
    if (kind === "linked" && item.check !== null) {
      await writeLinkedField(tx, item.gigId, item.check, done);
      return "toggled";
    }
    await tx.orm.ChecklistItem.where({ id }).update(
      done ? { doneAt: new Date(), doneById: userId } : { doneAt: null, doneById: null },
    );
    return "toggled";
  });
}
