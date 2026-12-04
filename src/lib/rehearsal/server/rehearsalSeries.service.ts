import { or } from "@prisma/orm-sqlite/orm-client";

import { rehearsalIdSchema, rehearsalSeriesIdSchema } from "#lib/ids.js";
import type { RehearsalId, RehearsalSeriesId } from "#lib/ids.js";
import { now } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Models, Scalars, Tx } from "#lib/server/db.js";

import { endBefore, fillUntil, seriesDates } from "../rehearsal";
import type { RehearsalSeriesInput } from "../rehearsal.schema";
import { answerAutoYes, copyAutoYes } from "./rehearsalAutoYes.service";

type SeriesRow = Omit<Scalars<Models.RehearsalSeries>, "id"> & { id: RehearsalSeriesId };

const toSeriesRow = (row: Scalars<Models.RehearsalSeries>): SeriesRow => ({
  ...row,
  id: rehearsalSeriesIdSchema.parse(row.id),
});

const knownKey = (seriesId: RehearsalSeriesId | null, date: string) => `${seriesId}/${date}`;

async function knownDates(tx: Tx, seriesIds: RehearsalSeriesId[]): Promise<Set<string>> {
  const rows = await tx.orm.Rehearsal.where((rehearsal) => rehearsal.seriesId.in(seriesIds))
    .where((rehearsal) => or(rehearsal.deletedAt.isNull(), rehearsal.deletedAt.isNotNull()))
    .select("seriesId", "date")
    .all();
  return new Set(
    rows.map((row) => knownKey(rehearsalSeriesIdSchema.nullable().parse(row.seriesId), row.date)),
  );
}

async function fillSeries(tx: Tx, series: SeriesRow[], today: string): Promise<number> {
  if (series.length === 0) {
    return 0;
  }
  const known = await knownDates(
    tx,
    series.map(({ id }) => id),
  );
  const rows = series.flatMap(({ id, weekday, from, until, start, end, place, notes }) =>
    seriesDates({ weekday, from, until: fillUntil(today, until) })
      .filter((date) => !known.has(knownKey(id, date)))
      .map((date) => ({
        id: newId(rehearsalIdSchema),
        date,
        start,
        end,
        place,
        notes,
        seriesId: id,
      })),
  );
  if (rows.length > 0) {
    await tx.orm.Rehearsal.createAndCount(rows);
    await answerAutoYes(tx, rows);
  }
  return rows.length;
}

export function createRehearsalSeries(
  db: Db,
  input: RehearsalSeriesInput,
  today: string,
): Promise<number> {
  return transaction(db, async (tx) => {
    const series = await tx.orm.RehearsalSeries.create({
      id: newId(rehearsalSeriesIdSchema),
      ...input,
    });
    return fillSeries(tx, [toSeriesRow(series)], today);
  });
}

export async function topUpSeries(db: Db, today: string): Promise<void> {
  await transaction(db, async (tx) => {
    const live = await tx.orm.RehearsalSeries.where((series) =>
      or(series.until.isNull(), series.until.gte(today)),
    ).all();
    await fillSeries(
      tx,
      live.map((series) => ({
        ...toSeriesRow(series),
        from: series.from > today ? series.from : today,
      })),
      today,
    );
  });
}

type Following = { rowId: RehearsalId; date: string; series: SeriesRow };

async function followingFrom(tx: Tx, rowId: RehearsalId): Promise<Following | undefined> {
  const row = await tx.orm.Rehearsal.where({ id: rowId }).select("date", "seriesId").first();
  const seriesId = row?.seriesId ?? null;
  if (row === null || seriesId === null) {
    return undefined;
  }
  const series = await tx.orm.RehearsalSeries.where({ id: seriesId }).first();
  return series === null ? undefined : { rowId, date: row.date, series: toSeriesRow(series) };
}

const rowsFrom = (tx: Tx, seriesId: RehearsalSeriesId, date: string) =>
  tx.orm.Rehearsal.where({ seriesId }).where((rehearsal) => rehearsal.date.gte(date));

// Rows past the end leave the series, so only dates deleted on their own stay tombstones.
async function removeAfter(
  tx: Tx,
  seriesId: RehearsalSeriesId,
  until: string | null,
): Promise<void> {
  if (until !== null) {
    await tx.orm.Rehearsal.where({ seriesId })
      .where((rehearsal) => rehearsal.date.gt(until))
      .where((rehearsal) => rehearsal.deletedAt.isNull())
      .updateAndCount({ seriesId: null, deletedAt: now() });
  }
}

async function updateInPlace(
  tx: Tx,
  { rowId, date, series }: Following,
  input: RehearsalSeriesInput,
  today: string,
): Promise<void> {
  const { start, end, place, notes, until } = input;
  const times = { start, end, place, notes };
  await tx.orm.RehearsalSeries.where({ id: series.id }).update({ ...times, until });
  await rowsFrom(tx, series.id, date)
    .where((rehearsal) => rehearsal.deletedAt.isNull())
    .where((rehearsal) => or(rehearsal.detached.eq(false), rehearsal.id.eq(rowId)))
    .updateAndCount({ ...times, detached: false });
  await removeAfter(tx, series.id, until);
  const from = series.from > today ? series.from : today;
  await fillSeries(tx, [{ ...series, ...times, until, from }], today);
}

async function moveWeekday(
  tx: Tx,
  { rowId, date, series }: Following,
  input: RehearsalSeriesInput,
  today: string,
): Promise<void> {
  const from = date > today ? date : today;
  const until = endBefore(from);
  await tx.orm.RehearsalSeries.where({ id: series.id }).update({ until });
  const moved = toSeriesRow(
    await tx.orm.RehearsalSeries.create({ ...input, id: newId(rehearsalSeriesIdSchema), from }),
  );
  await copyAutoYes(tx, series.id, moved.id);
  await rowsFrom(tx, series.id, from)
    .where((rehearsal) => rehearsal.deletedAt.isNull())
    .where((rehearsal) => rehearsal.detached.eq(true))
    .where((rehearsal) => rehearsal.id.neq(rowId))
    .updateAndCount({ seriesId: moved.id });
  await removeAfter(tx, series.id, until);
  await removeAfter(tx, moved.id, moved.until);
  await fillSeries(tx, [moved], today);
}

export function updateSeriesFrom(
  db: Db,
  rowId: RehearsalId,
  input: RehearsalSeriesInput,
  today: string,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    const following = await followingFrom(tx, rowId);
    if (following === undefined) {
      return false;
    }
    await (input.weekday === following.series.weekday
      ? updateInPlace(tx, following, input, today)
      : moveWeekday(tx, following, input, today));
    return true;
  });
}

export async function endSeries(db: Db, rowId: RehearsalId): Promise<void> {
  await transaction(db, async (tx) => {
    const following = await followingFrom(tx, rowId);
    if (following === undefined) {
      return;
    }
    const { date, series } = following;
    const until = endBefore(date);
    await tx.orm.RehearsalSeries.where({ id: series.id }).update({ until });
    await removeAfter(tx, series.id, until);
  });
}
