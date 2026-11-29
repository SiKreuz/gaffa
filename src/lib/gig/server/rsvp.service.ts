import type { GigId, UserId } from "#lib/ids.js";
import type { RsvpInput } from "#lib/rsvp/rsvp.schema.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { hasMember } from "#lib/user/server/user.service.js";

import { isClosed } from "../status";

type MemberOfGig = { gigId: GigId; userId: UserId };
type Rsvp = RsvpInput & MemberOfGig & { answeredById?: UserId };

export type AnswerResult = "answered" | "notFound" | "closed";

export function answerGig(
  db: Db,
  { gigId, userId, answer, answeredById }: Rsvp,
): Promise<AnswerResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("status").first();
    if (!(gig && (await hasMember(tx, userId)))) {
      return "notFound";
    }
    if (isClosed(gig.status)) {
      return "closed";
    }
    await tx.orm.GigRsvp.where({ gigId, userId }).delete();
    await tx.orm.GigRsvp.create({
      gigId,
      userId,
      answer,
      answeredAt: new Date(),
      answeredById: answeredById === userId ? null : (answeredById ?? null),
    });
    return "answered";
  });
}

export function clearAnswer(db: Db, { gigId, userId }: MemberOfGig): Promise<"cleared" | "closed"> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("status").first();
    if (gig && isClosed(gig.status)) {
      return "closed";
    }
    await tx.orm.GigRsvp.where({ gigId, userId }).delete();
    return "cleared";
  });
}
