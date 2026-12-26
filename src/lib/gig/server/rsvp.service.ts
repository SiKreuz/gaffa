import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { RsvpInput } from "#lib/rsvp/rsvp.schema.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";
import { hasMember, removedMemberNames } from "#lib/user/server/user.service.js";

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
    await tx.orm.GigRsvp.where({ gigId, userId }).deleteFirst();
    await tx.orm.GigRsvp.create({
      gigId,
      userId,
      answer,
      answeredAt: now(),
      answeredById: answeredById === userId ? null : (answeredById ?? null),
    });
    return "answered";
  });
}

type RemovedMember = { id: UserId; name: string };

export async function removedYesSayers(
  db: Reader,
  gigIds: readonly GigId[],
): Promise<Map<GigId, RemovedMember[]>> {
  const rows = await db.orm.GigRsvp.where((rsvp) => rsvp.gigId.in([...gigIds]))
    .where({ answer: "yes" })
    .select("gigId", "userId")
    .all();
  const names = await removedMemberNames(
    db,
    rows.map((row) => userIdSchema.parse(row.userId)),
  );
  const removed = new Map<GigId, RemovedMember[]>();
  for (const row of rows) {
    const id = userIdSchema.parse(row.userId);
    const name = names.get(id);
    if (name !== undefined) {
      const gigId = gigIdSchema.parse(row.gigId);
      removed.set(gigId, [...(removed.get(gigId) ?? []), { id, name }]);
    }
  }
  return removed;
}

export function clearAnswer(db: Db, { gigId, userId }: MemberOfGig): Promise<"cleared" | "closed"> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id: gigId }).select("status").first();
    if (gig && isClosed(gig.status)) {
      return "closed";
    }
    await tx.orm.GigRsvp.where({ gigId, userId }).deleteFirst();
    return "cleared";
  });
}
