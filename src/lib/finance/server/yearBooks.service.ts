import { listGigDates, listGigsBetween } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import type { GigId, TourId, UserId } from "#lib/ids.js";
import type { Db, Reader } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { tourChoices } from "#lib/tour/server/tour.service.js";
import type { Tour } from "#lib/tour/tour.types.js";

import { expectedFor } from "../finance";
import { countsInYear, financeYears, yearOf, yearSteps } from "../year";
import { yearBooksSchema } from "../year.types";
import type { YearBooks } from "../year.types";
import { toLedgerEntry } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";
import { namesOf } from "./ledgerList.service";

type Span = { from: string; to: string };

function byDate(db: Reader) {
  return db.orm.LedgerEntry.orderBy((entry) => entry.date.asc()).orderBy((entry) => entry.id.asc());
}

async function ownEntriesIn(db: Reader, { from, to }: Span): Promise<EntryRow[]> {
  const rows = await byDate(db)
    .where((entry) => entry.gigId.isNull())
    .where((entry) => entry.date.gte(from))
    .where((entry) => entry.date.lte(to))
    .all();
  return rows;
}

async function gigEntries(db: Reader, gigs: readonly { id: GigId }[]): Promise<EntryRow[]> {
  if (gigs.length === 0) {
    return [];
  }
  const rows = await byDate(db)
    .where((entry) => entry.gigId.in(gigs.map((gig) => gig.id)))
    .all();
  return rows;
}

const tourOf = (row: EntryRow) => (row.tourId === null ? null : tourIdSchema.parse(row.tourId));

async function toursById(db: Reader, ids: readonly (TourId | null)[]): Promise<Map<TourId, Tour>> {
  const tours = await tourChoices(
    db,
    ids.flatMap((id) => (id === null ? [] : [id])),
  );
  return new Map(tours.map((tour) => [tour.id, tour]));
}

type Context = {
  names: ReadonlyMap<UserId, string>;
  tours: ReadonlyMap<TourId, Tour>;
};

function ownEntries(rows: readonly EntryRow[], { names, tours }: Context) {
  return {
    tourEntries: rows.flatMap((row) => {
      const tourId = tourOf(row);
      const tour = tourId === null ? undefined : tours.get(tourId);
      return tour ? [{ ...toLedgerEntry(row, names), tour }] : [];
    }),
    bandEntries: rows.filter((row) => row.tourId === null).map((row) => toLedgerEntry(row, names)),
  };
}

export async function getYearBooks(db: Db, year: number): Promise<YearBooks> {
  const span = { from: `${year}-01-01`, to: `${year}-12-31` };
  const [gigs, own, settings] = await Promise.all([
    listGigsBetween(db, span.from, span.to),
    ownEntriesIn(db, span),
    getSettings(db),
  ]);
  const booked = await gigEntries(db, gigs);
  const byGig = Map.groupBy(booked, (row): GigId => gigIdSchema.parse(row.gigId));
  const counted = gigs.filter((gig) => countsInYear(gig.basics.status, byGig.has(gig.id)));
  const [names, tours] = await Promise.all([
    namesOf(db, [...booked, ...own]),
    toursById(db, [...counted.map((gig) => gig.basics.tourId), ...own.map((row) => tourOf(row))]),
  ]);
  return yearBooksSchema.parse({
    year,
    gigs: counted.map((gig) => ({
      id: gig.id,
      title: gig.basics.title,
      date: gig.basics.date,
      venue: gig.venue && { name: gig.venue.name, city: gig.venue.city },
      tour: gig.basics.tourId === null ? null : (tours.get(gig.basics.tourId) ?? null),
      expected: expectedFor(gig, settings),
      entries: (byGig.get(gig.id) ?? []).map((row) => toLedgerEntry(row, names)),
    })),
    ...ownEntries(own, { names, tours }),
  });
}

export async function listFinanceYears(db: Reader): Promise<number[]> {
  const [gigs, entries] = await Promise.all([
    listGigDates(db),
    db.orm.LedgerEntry.select("gigId", "date").all(),
  ]);
  return financeYears(
    gigs,
    entries.map(({ gigId, date }) => ({
      gigId: gigId === null ? null : gigIdSchema.parse(gigId),
      date,
    })),
  );
}

export type YearView = { books: YearBooks; previous: number | null; next: number | null };

export async function getYearView(db: Db, year: number, today: string): Promise<YearView> {
  const [books, years] = await Promise.all([getYearBooks(db, year), listFinanceYears(db)]);
  return { books, ...yearSteps(years, year, yearOf(today)) };
}
