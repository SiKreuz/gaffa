import { or } from "@prisma/orm-sqlite/orm-client";

import { datedText } from "#lib/gig/server/dated.js";
import { listGigDates, listGigsBetween } from "#lib/gig/server/gig.service.js";
import { lastDay } from "#lib/gig/status.js";
import { gigIdSchema, tourIdSchema } from "#lib/ids.js";
import type { GigId, TourId, UserId } from "#lib/ids.js";
import { dayText } from "#lib/server/clock.js";
import type { Db, Reader } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import { expectedFor } from "../finance";
import { countsInYear, financeYears, yearSteps } from "../year";
import { yearBooksSchema } from "../year.types";
import type { PayoutCount, YearBooks, YearTour } from "../year.types";
import { toLedgerEntry } from "./ledger.mapper";
import type { EntryRow } from "./ledger.mapper";
import { namesOf } from "./ledgerList.service";

type Span = { from: Temporal.PlainDate; to: Temporal.PlainDate };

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

type Payouts = {
  byGig: ReadonlyMap<string, PayoutCount>;
  byTour: ReadonlyMap<string, PayoutCount>;
};

const noPayout: PayoutCount = { paid: 0, total: 0 };

function countPayouts(
  shares: readonly { owner: string | null; paidAt: Temporal.Instant | null }[],
) {
  const counts = new Map<string, PayoutCount>();
  for (const { owner, paidAt } of shares) {
    if (owner !== null) {
      const { paid, total } = counts.get(owner) ?? noPayout;
      counts.set(owner, { paid: paid + (paidAt === null ? 0 : 1), total: total + 1 });
    }
  }
  return counts;
}

async function sharesOf(db: Reader, owner: "gigId" | "tourId", ids: readonly string[]) {
  if (ids.length === 0) {
    return new Map<string, PayoutCount>();
  }
  const rows = await db.orm.Share.where((share) => share.amount.gt(0))
    .where((share) => share[owner].in([...ids]))
    .select(owner, "paidAt")
    .all();
  return countPayouts(rows.map((row) => ({ owner: row[owner], paidAt: row.paidAt })));
}

async function payoutsOf(
  db: Reader,
  gigIds: readonly GigId[],
  tourIds: readonly TourId[],
): Promise<Payouts> {
  const [byGig, byTour] = await Promise.all([
    sharesOf(db, "gigId", gigIds),
    sharesOf(db, "tourId", [...new Set(tourIds)]),
  ]);
  return { byGig, byTour };
}

async function lastDays(db: Reader, tourIds: readonly TourId[]): Promise<Map<string, string>> {
  const rows = await db.orm.Gig.where((gig) => gig.tourId.in([...tourIds]))
    .where({ status: "confirmed" })
    .select("tourId", "date", "openUntil")
    .all();
  const days = new Map<string, string>();
  for (const row of rows) {
    const day = lastDay(datedText(row));
    const known = row.tourId === null ? undefined : days.get(row.tourId);
    if (row.tourId !== null && (known === undefined || day > known)) {
      days.set(row.tourId, day);
    }
  }
  return days;
}

async function travelBookedOn(db: Reader, tourIds: readonly TourId[]): Promise<Set<string>> {
  const stops = await db.orm.Gig.where((gig) => gig.tourId.in([...tourIds]))
    .select("id", "tourId")
    .all();
  const tourOfGig = new Map(stops.map((stop) => [stop.id, stop.tourId]));
  const rows = await db.orm.LedgerEntry.where({ category: "travel" })
    .where((entry) =>
      or(entry.tourId.in([...tourIds]), entry.gigId.in(stops.map((stop) => stop.id))),
    )
    .select("tourId", "gigId")
    .all();
  return new Set(
    rows.flatMap((row) => {
      const tourId = row.tourId ?? (row.gigId === null ? null : tourOfGig.get(row.gigId));
      return tourId === null || tourId === undefined ? [] : [tourId];
    }),
  );
}

async function toursById(
  db: Reader,
  ids: readonly (TourId | null)[],
  byTour: Payouts["byTour"],
): Promise<Map<TourId, YearTour>> {
  const wanted = [...new Set(ids.flatMap((id) => (id === null ? [] : [id])))];
  if (wanted.length === 0) {
    return new Map();
  }
  const [rows, days, travelled] = await Promise.all([
    db.orm.Tour.where((tour) => tour.id.in(wanted))
      .select("id", "name", "settledAt")
      .all(),
    lastDays(db, wanted),
    travelBookedOn(db, wanted),
  ]);
  return new Map(
    rows.map((row) => {
      const id = tourIdSchema.parse(row.id);
      const payout = byTour.get(row.id) ?? noPayout;
      const settled = row.settledAt !== null;
      const travelBooked = travelled.has(row.id);
      const last = days.get(row.id) ?? null;
      return [id, { id, name: row.name, settled, payout, lastDay: last, travelBooked }];
    }),
  );
}

type Context = {
  names: ReadonlyMap<UserId, string>;
  tours: ReadonlyMap<TourId, YearTour>;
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
  const span = {
    from: Temporal.PlainDate.from({ year, month: 1, day: 1 }),
    to: Temporal.PlainDate.from({ year, month: 12, day: 31 }),
  };
  const [gigs, own, settings] = await Promise.all([
    listGigsBetween(db, span.from, span.to),
    ownEntriesIn(db, span),
    getSettings(db),
  ]);
  const booked = await gigEntries(db, gigs);
  const byGig = Map.groupBy(booked, (row): GigId => gigIdSchema.parse(row.gigId));
  const counted = gigs.filter((gig) => countsInYear(gig.basics.status, byGig.has(gig.id)));
  const tourIds = [...counted.map((gig) => gig.basics.tourId), ...own.map((row) => tourOf(row))];
  const [names, payouts] = await Promise.all([
    namesOf(db, [...booked, ...own]),
    payoutsOf(
      db,
      counted.map((gig) => gig.id),
      tourIds.flatMap((id) => (id === null ? [] : [id])),
    ),
  ]);
  const tours = await toursById(db, tourIds, payouts.byTour);
  return yearBooksSchema.parse({
    year,
    gigs: counted.map((gig) => ({
      id: gig.id,
      title: gig.basics.title,
      date: gig.basics.date,
      status: gig.basics.status,
      lastDay: lastDay(gig.basics),
      settled: gig.settled,
      payout: payouts.byGig.get(gig.id) ?? noPayout,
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
      date: dayText(date),
    })),
  );
}

export type YearView = { books: YearBooks; previous: number | null; next: number | null };

export async function getYearView(
  db: Db,
  year: number,
  today: Temporal.PlainDate,
): Promise<YearView> {
  const [books, years] = await Promise.all([getYearBooks(db, year), listFinanceYears(db)]);
  return { books, ...yearSteps(years, year, today.year) };
}
