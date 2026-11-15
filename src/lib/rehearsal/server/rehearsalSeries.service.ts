import { or } from "@prisma/orm-sqlite/orm-client";

import { newId, transaction } from "#lib/server/db.js";
import type { Db, Models, Scalars, Tx } from "#lib/server/db.js";

import { fillUntil, seriesDates } from "../rehearsal";
import type { RehearsalSeriesInput } from "../rehearsal.schema";

type SeriesRow = Scalars<Models.RehearsalSeries>;

const knownKey = (seriesId: string | null, date: string) => `${seriesId}/${date}`;

async function knownDates(tx: Tx, seriesIds: string[]): Promise<Set<string>> {
  const rows = await tx.orm.Rehearsal.where((rehearsal) => rehearsal.seriesId.in(seriesIds))
    .where((rehearsal) => or(rehearsal.deletedAt.isNull(), rehearsal.deletedAt.isNotNull()))
    .select("seriesId", "date")
    .all();
  return new Set(rows.map((row) => knownKey(row.seriesId, row.date)));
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
      .map((date) => ({ id: newId(), date, start, end, place, notes, seriesId: id })),
  );
  if (rows.length > 0) {
    await tx.orm.Rehearsal.createAndCount(rows);
  }
  return rows.length;
}

export function createRehearsalSeries(
  db: Db,
  input: RehearsalSeriesInput,
  today: string,
): Promise<number> {
  return transaction(db, async (tx) => {
    const series = await tx.orm.RehearsalSeries.create({ id: newId(), ...input });
    return fillSeries(tx, [series], today);
  });
}

export async function topUpSeries(db: Db, today: string): Promise<void> {
  await transaction(db, async (tx) => {
    const live = await tx.orm.RehearsalSeries.where((series) =>
      or(series.until.isNull(), series.until.gte(today)),
    ).all();
    await fillSeries(
      tx,
      live.map((series) => ({ ...series, from: series.from > today ? series.from : today })),
      today,
    );
  });
}
