import { gigIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, UserId } from "#lib/ids.js";
import type { RsvpInput } from "#lib/rsvp/rsvp.schema.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { hasMember, formerMemberNames } from "#lib/user/server/user.service.js";

import { isClosed } from "../status";
import { overWhenRemoved } from "./dated";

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

type FormerPlayer = { id: UserId; name: string };

async function removedEngineers(db: Reader, gigIds: readonly GigId[]) {
  const gigs = await db.orm.Gig.where((gig) => gig.id.in([...gigIds]))
    .select("id", "date", "openUntil")
    .include("engineers", (link) =>
      link
        .select("userId")
        .include("user", (engineer) =>
          engineer.where((user) => user.deletedAt.isNotNull()).select("id", "name", "deletedAt"),
        ),
    )
    .all();
  return gigs.flatMap(({ engineers, ...gig }) =>
    engineers.flatMap(({ user }) => {
      const removedAt = user?.deletedAt ?? null;
      if (user === null || removedAt === null || !overWhenRemoved(gig, removedAt)) {
        return [];
      }
      const id = userIdSchema.parse(user.id);
      return [{ gigId: gigIdSchema.parse(gig.id), id, name: user.name }];
    }),
  );
}

async function formerYesSayers(db: Reader, gigIds: readonly GigId[]) {
  const rows = await db.orm.GigRsvp.where((rsvp) => rsvp.gigId.in([...gigIds]))
    .where({ answer: "yes" })
    .select("gigId", "userId")
    .all();
  const names = await formerMemberNames(
    db,
    rows.map((row) => userIdSchema.parse(row.userId)),
  );
  return rows.flatMap((row) => {
    const id = userIdSchema.parse(row.userId);
    const name = names.get(id);
    return name === undefined ? [] : [{ gigId: gigIdSchema.parse(row.gigId), id, name }];
  });
}

export async function formerPlayers(
  db: Reader,
  gigIds: readonly GigId[],
): Promise<Map<GigId, FormerPlayer[]>> {
  const [players, engineers] = await Promise.all([
    formerYesSayers(db, gigIds),
    removedEngineers(db, gigIds),
  ]);
  const former = new Map<GigId, FormerPlayer[]>();
  for (const { gigId, id, name } of [...players, ...engineers]) {
    const known = former.get(gigId) ?? [];
    if (!known.some((person) => person.id === id)) {
      former.set(gigId, [...known, { id, name }]);
    }
  }
  return former;
}

export async function clearAnswers(
  tx: Tx,
  gigIds: readonly GigId[],
  userId: UserId,
): Promise<void> {
  await tx.orm.GigRsvp.where({ userId })
    .where((rsvp) => rsvp.gigId.in([...gigIds]))
    .deleteAll();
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
