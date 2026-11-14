import type { RsvpInput } from "#lib/rsvp/rsvp.schema.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { hasMember } from "#lib/user/server/user.service.js";

import { isAnswerable } from "./rehearsal.service";

type RehearsalAnswer = RsvpInput & { rehearsalId: string; userId: string };
type AnswerAll = RsvpInput & { userId: string; today: string };

export function answerRehearsal(
  db: Db,
  { rehearsalId, userId, answer }: RehearsalAnswer,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!((await isAnswerable(tx, rehearsalId)) && (await hasMember(tx, userId)))) {
      return false;
    }
    await tx.orm.RehearsalRsvp.where({ rehearsalId, userId }).delete();
    await tx.orm.RehearsalRsvp.create({ rehearsalId, userId, answer, answeredAt: new Date() });
    return true;
  });
}

export function answerAllOpen(db: Db, { userId, answer, today }: AnswerAll): Promise<number> {
  return transaction(db, async (tx) => {
    const rehearsals = await tx.orm.Rehearsal.select("id", "date", "cancelledAt")
      .include("rsvps", (rsvp) => rsvp.where({ userId }).select("userId"))
      .all();
    const open = rehearsals.filter(
      (rehearsal) =>
        rehearsal.date >= today && rehearsal.cancelledAt === null && rehearsal.rsvps.length === 0,
    );
    const answeredAt = new Date();
    await tx.orm.RehearsalRsvp.createAndCount(
      open.map((rehearsal) => ({ rehearsalId: rehearsal.id, userId, answer, answeredAt })),
    );
    return open.length;
  });
}
