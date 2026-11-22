import { answerOf } from "#lib/rsvp/roster.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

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
  return transaction(db, async (tx) => {
    const row = await tx.orm.Rehearsal.where({ id })
      .select("seriesId", "date", "start", "end")
      .first();
    if (row === null) {
      return false;
    }
    if (row.seriesId !== null && row.date !== input.date) {
      await tx.orm.Rehearsal.createAndCount([{ id: newId(), ...row, deletedAt: new Date() }]);
    }
    const inSeries = row.seriesId !== null;
    await tx.orm.Rehearsal.where({ id }).update({
      ...input,
      endDate: inSeries ? null : input.endDate,
      detached: inSeries ? 1 : 0,
    });
    return true;
  });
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

export async function isAnswerable(tx: Tx, id: string): Promise<boolean> {
  const rehearsal = await tx.orm.Rehearsal.where({ id }).select("cancelledAt").first();
  return rehearsal?.cancelledAt === null;
}

export async function deleteRehearsal(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Rehearsal.where({ id }).delete());
}

export async function listRehearsals(db: Reader): Promise<Rehearsal[]> {
  const rows = await db.orm.Rehearsal.include("series", (series) =>
    series.select("id", "weekday", "until"),
  )
    .include("rsvps", (rsvp) =>
      rsvp.select("userId", "answer").include("user", (user) => user.select("id")),
    )
    .all();
  return rows.map((row) => toRehearsal(row)).toSorted(byStartTime);
}

export async function listCalendarRehearsals(db: Reader, userId: string): Promise<Rehearsal[]> {
  const rehearsals = await listRehearsals(db);
  return rehearsals.filter((rehearsal) => answerOf(rehearsal.rsvps, userId) === "yes");
}
