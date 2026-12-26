import type { RehearsalId, RehearsalSeriesId, UserId } from "#lib/ids.js";
import type { RsvpInput } from "#lib/rsvp/rsvp.schema.js";
import { dayText, now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";
import { hasMember } from "#lib/user/server/user.service.js";

import { lastDay } from "../rehearsal";
import { isAnswerable } from "./rehearsal.service";

type RehearsalAnswer = RsvpInput & { rehearsalId: RehearsalId; userId: UserId };
type AnswerAll = RsvpInput & { userId: UserId; today: Temporal.PlainDate };

export function answerRehearsal(
  db: Db,
  { rehearsalId, userId, answer }: RehearsalAnswer,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!((await isAnswerable(tx, rehearsalId)) && (await hasMember(tx, userId)))) {
      return false;
    }
    await tx.orm.RehearsalRsvp.where({ rehearsalId, userId }).deleteFirst();
    await tx.orm.RehearsalRsvp.create({ rehearsalId, userId, answer, answeredAt: now() });
    return true;
  });
}

type OpenAnswer = AnswerAll & { seriesId?: RehearsalSeriesId };

export async function answerOpen(
  tx: Tx,
  { userId, answer, today, seriesId }: OpenAnswer,
): Promise<number> {
  const rehearsals = await tx.orm.Rehearsal.select(
    "id",
    "date",
    "endDate",
    "cancelledAt",
    "seriesId",
  )
    .include("rsvps", (rsvp) => rsvp.where({ userId }).select("userId"))
    .all();
  const open = rehearsals.filter(
    (rehearsal) =>
      (seriesId === undefined || rehearsal.seriesId === seriesId) &&
      lastDay({ date: dayText(rehearsal.date), endDate: dayText(rehearsal.endDate) }) >=
        dayText(today) &&
      rehearsal.cancelledAt === null &&
      rehearsal.rsvps.length === 0,
  );
  const answeredAt = now();
  await tx.orm.RehearsalRsvp.createAndCount(
    open.map((rehearsal) => ({ rehearsalId: rehearsal.id, userId, answer, answeredAt })),
  );
  return open.length;
}

export function answerAllOpen(db: Db, input: AnswerAll): Promise<number> {
  return transaction(db, (tx) => answerOpen(tx, input));
}
