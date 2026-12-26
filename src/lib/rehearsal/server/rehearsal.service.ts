import { rehearsalIdSchema } from "#lib/ids.js";
import type { RehearsalId, UserId } from "#lib/ids.js";
import { answerOf } from "#lib/rsvp/roster.js";
import { dayText, now, toDay, toTime } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";

import { byStartTime } from "../rehearsal";
import type { RehearsalInput } from "../rehearsal.schema";
import type { Rehearsal } from "../rehearsal.types";
import { toRehearsal } from "./rehearsal.mapper";

export function createRehearsal(db: Db, input: RehearsalInput): Promise<RehearsalId> {
  return transaction(db, async (tx) => {
    const id = newId(rehearsalIdSchema);
    await tx.orm.Rehearsal.create({
      id,
      ...input,
      date: toDay(input.date),
      endDate: toDay(input.endDate),
      start: toTime(input.start),
      end: toTime(input.end),
    });
    return id;
  });
}

export function updateRehearsal(db: Db, id: RehearsalId, input: RehearsalInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    const row = await tx.orm.Rehearsal.where({ id })
      .select("seriesId", "date", "start", "end")
      .first();
    if (row === null) {
      return false;
    }
    if (row.seriesId !== null && dayText(row.date) !== input.date) {
      await tx.orm.Rehearsal.createAndCount([
        { id: newId(rehearsalIdSchema), ...row, deletedAt: now() },
      ]);
    }
    const inSeries = row.seriesId !== null;
    await tx.orm.Rehearsal.where({ id }).updateFirst({
      ...input,
      date: toDay(input.date),
      endDate: inSeries ? null : toDay(input.endDate),
      start: toTime(input.start),
      end: toTime(input.end),
      detached: inSeries,
    });
    return true;
  });
}

function setCancelled(
  db: Db,
  id: RehearsalId,
  cancelledAt: Temporal.Instant | null,
): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Rehearsal.where({ id }).updateFirst({ cancelledAt })) !== null,
  );
}

export function cancelRehearsal(db: Db, id: RehearsalId): Promise<boolean> {
  return setCancelled(db, id, now());
}

export function reinstateRehearsal(db: Db, id: RehearsalId): Promise<boolean> {
  return setCancelled(db, id, null);
}

export async function isAnswerable(tx: Tx, id: RehearsalId): Promise<boolean> {
  const rehearsal = await tx.orm.Rehearsal.where({ id }).select("cancelledAt").first();
  return rehearsal?.cancelledAt === null;
}

export async function deleteRehearsal(db: Db, id: RehearsalId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Rehearsal.where({ id }).deleteFirst());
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

export async function listCalendarRehearsals(db: Reader, userId: UserId): Promise<Rehearsal[]> {
  const rehearsals = await listRehearsals(db);
  return rehearsals.filter((rehearsal) => answerOf(rehearsal.rsvps, userId) === "yes");
}
