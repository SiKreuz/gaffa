import { discordMessageIdSchema, gigIdSchema } from "#lib/ids.js";
import type { DiscordMessageId, GigId } from "#lib/ids.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader } from "#lib/server/db.js";

import type { GigDetail } from "../gig.types";
import { withDetail } from "./gig.service";
import { toGigDetail } from "./gigDetail.mapper";

export function claimRequestPost(db: Db, id: GigId, at: Temporal.Instant): Promise<boolean> {
  return transaction(db, async (tx) => {
    const claimed = await tx.orm.Gig.where({ id, status: "pending" })
      .where((gig) => gig.requestAnnouncedAt.isNull())
      .updateAndCount({ requestAnnouncedAt: at });
    return claimed === 1;
  });
}

export async function releaseRequestPost(db: Db, id: GigId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).updateFirst({ requestAnnouncedAt: null }));
}

export async function listPendingWithAnswerByBetween(
  db: Reader,
  from: Temporal.PlainDate,
  to: Temporal.PlainDate,
): Promise<GigDetail[]> {
  const rows = await withDetail(db)
    .where({ status: "pending" })
    .where((gig) => gig.answerReminderSentAt.isNull())
    .where((gig) => gig.answerBy.gte(from))
    .where((gig) => gig.answerBy.lte(to))
    .all();
  return rows.map((row) => toGigDetail(row));
}

export async function markAnswerReminderSent(
  db: Db,
  id: GigId,
  at: Temporal.Instant,
): Promise<void> {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).updateFirst({ answerReminderSentAt: at }));
}

export async function storeRequestMessage(
  db: Db,
  id: GigId,
  messageId: DiscordMessageId,
): Promise<void> {
  await transaction(db, (tx) =>
    tx.orm.Gig.where({ id }).updateFirst({ requestMessageId: messageId }),
  );
}

export async function requestMessageId(db: Db, id: GigId): Promise<DiscordMessageId | null> {
  const row = await db.orm.Gig.where({ id }).select("requestMessageId").first();
  return discordMessageIdSchema.nullable().parse(row?.requestMessageId ?? null);
}

export async function listOpenRequestPosts(
  db: Reader,
  today: Temporal.PlainDate,
): Promise<GigId[]> {
  const rows = await db.orm.Gig.where({ status: "pending" })
    .where((gig) => gig.requestMessageId.isNotNull())
    .where((gig) => gig.date.gte(today))
    .select("id")
    .all();
  return rows.map((row) => gigIdSchema.parse(row.id));
}

export async function forgetRequestMessage(db: Db, id: GigId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).updateFirst({ requestMessageId: null }));
}
