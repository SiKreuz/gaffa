import type { RsvpInput } from "#lib/rsvp/rsvp.schema.js";
import { transaction } from "#lib/server/db.js";
import type { Db } from "#lib/server/db.js";
import { hasMember } from "#lib/user/server/user.service.js";

import { hasGig } from "./gig.service";

type MemberOfGig = { gigId: string; userId: string };
type Rsvp = RsvpInput & MemberOfGig & { answeredById?: string };

export function answerGig(db: Db, { gigId, userId, answer, answeredById }: Rsvp): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!((await hasGig(tx, gigId)) && (await hasMember(tx, userId)))) {
      return false;
    }
    await tx.orm.GigRsvp.where({ gigId, userId }).delete();
    await tx.orm.GigRsvp.create({
      gigId,
      userId,
      answer,
      answeredAt: new Date(),
      answeredById: answeredById === userId ? null : (answeredById ?? null),
    });
    return true;
  });
}

export async function clearAnswer(db: Db, { gigId, userId }: MemberOfGig): Promise<void> {
  await transaction(db, (tx) => tx.orm.GigRsvp.where({ gigId, userId }).delete());
}
