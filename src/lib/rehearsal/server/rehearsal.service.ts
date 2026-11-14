import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";

import { byStartTime } from "../rehearsal";
import type { RehearsalInput } from "../rehearsal.schema";
import type { Rehearsal } from "../rehearsal.types";
import { toRehearsal } from "./rehearsal.mapper";

export function createRehearsal(db: Db, input: RehearsalInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Rehearsal.create({ id, ...input });
    return id;
  });
}

export function updateRehearsal(db: Db, id: string, input: RehearsalInput): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Rehearsal.where({ id }).update(input)) !== null,
  );
}

function setCancelled(db: Db, id: string, cancelledAt: Date | null): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Rehearsal.where({ id }).update({ cancelledAt })) !== null,
  );
}

export function cancelRehearsal(db: Db, id: string): Promise<boolean> {
  return setCancelled(db, id, new Date());
}

export function reinstateRehearsal(db: Db, id: string): Promise<boolean> {
  return setCancelled(db, id, null);
}

export async function deleteRehearsal(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Rehearsal.where({ id }).delete());
}

export async function listRehearsals(db: Reader): Promise<Rehearsal[]> {
  const rows = await db.orm.Rehearsal.all();
  return rows.map((row) => toRehearsal(row)).toSorted(byStartTime);
}
