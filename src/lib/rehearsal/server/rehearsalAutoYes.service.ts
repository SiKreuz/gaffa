import { or } from "@prisma/orm-sqlite/orm-client";

import { weekdays } from "#lib/enums.js";
import type { RehearsalId, RehearsalSeriesId, UserId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { hasMember } from "#lib/user/server/user.service.js";

import type { RehearsalSeriesSummary } from "../rehearsal.types";
import { toRehearsalSeriesSummary } from "./rehearsal.mapper";
import { answerOpen } from "./rehearsalRsvp.service";

type AutoYes = {
  seriesId: RehearsalSeriesId;
  userId: UserId;
  on: boolean;
  today: Temporal.PlainDate;
};

export function setAutoYes(db: Db, { seriesId, userId, on, today }: AutoYes): Promise<boolean> {
  return transaction(db, async (tx) => {
    const series = await tx.orm.RehearsalSeries.where({ id: seriesId }).select("id").first();
    if (series === null || !(await hasMember(tx, userId))) {
      return false;
    }
    await tx.orm.RehearsalSeriesAutoYes.where({ seriesId, userId }).deleteAll();
    if (on) {
      await tx.orm.RehearsalSeriesAutoYes.create({ seriesId, userId, createdAt: now() });
      await answerOpen(tx, { userId, answer: "yes", today, seriesId });
    }
    return true;
  });
}

type NewRow = { id: RehearsalId; seriesId: RehearsalSeriesId };

export async function answerAutoYes(tx: Tx, rows: NewRow[]): Promise<void> {
  const seriesIds = [...new Set(rows.map((row) => row.seriesId))];
  const subscriptions = await tx.orm.RehearsalSeriesAutoYes.where((autoYes) =>
    autoYes.seriesId.in(seriesIds),
  )
    .select("seriesId", "userId")
    .include("user", (user) => user.select("id"))
    .all();
  const members = subscriptions.filter((subscription) => subscription.user !== null);
  const answeredAt = now();
  const rsvps = rows.flatMap((row) =>
    members
      .filter((member) => member.seriesId === row.seriesId)
      .map(({ userId }) => ({ rehearsalId: row.id, userId, answer: "yes" as const, answeredAt })),
  );
  if (rsvps.length > 0) {
    await tx.orm.RehearsalRsvp.createAndCount(rsvps);
  }
}

export async function copyAutoYes(
  tx: Tx,
  fromId: RehearsalSeriesId,
  toId: RehearsalSeriesId,
): Promise<void> {
  const subscriptions = await tx.orm.RehearsalSeriesAutoYes.where({ seriesId: fromId })
    .select("userId")
    .all();
  if (subscriptions.length > 0) {
    const createdAt = now();
    await tx.orm.RehearsalSeriesAutoYes.createAndCount(
      subscriptions.map(({ userId }) => ({ seriesId: toId, userId, createdAt })),
    );
  }
}

const weekdayOrder = (series: RehearsalSeriesSummary) => weekdays.indexOf(series.weekday);

export async function listSeriesFor(
  db: Reader,
  userId: UserId,
  today: Temporal.PlainDate,
): Promise<RehearsalSeriesSummary[]> {
  const rows = await db.orm.RehearsalSeries.where((series) =>
    or(series.until.isNull(), series.until.gte(today)),
  )
    .select("id", "weekday", "start", "end", "place")
    .include("autoYes", (autoYes) => autoYes.where({ userId }).select("userId"))
    .all();
  return rows
    .map((row) => toRehearsalSeriesSummary(row))
    .toSorted((a, b) => weekdayOrder(a) - weekdayOrder(b) || a.start.localeCompare(b.start));
}
