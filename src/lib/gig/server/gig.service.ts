import { or } from "@prisma/orm-sqlite/orm-client";

import { copyChecklistTemplate } from "#lib/checklist/server/checklist.service.js";
import { booksLocked, isSettled } from "#lib/finance/server/settle.service.js";
import { gigIdSchema, timetableEntryIdSchema } from "#lib/ids.js";
import type { ActId, FestivalId, GigId, TourId, UserId } from "#lib/ids.js";
import { dayText, optionalTime, toDay } from "#lib/server/clock.js";
import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Models, Reader, Scalars, Tx } from "#lib/server/db.js";
import { addDefaultBackline } from "#lib/tech/server/tech.service.js";

import { defaultTimetable, gigNeighbours } from "../gig";
import type { GigBasicsInput, TimetableEntryInput } from "../gig.schema";
import { gigNeighboursSchema } from "../gig.types";
import type { GigDetail, GigNeighbours } from "../gig.types";
import { saveBasics } from "./gigBasics.service";
import { actOwner, festivalOwner, relinkContacts, venueOwner } from "./gigContact.service";
import { toGigDetail } from "./gigDetail.mapper";

export type NewGig = Pick<GigBasicsInput, "title" | "date" | "venueId" | "answerBy"> &
  Partial<
    Pick<
      Scalars<Models.Gig>,
      "status" | "requestTo" | "dealType" | "fee" | "doorPercent" | "rent" | "notes" | "type"
    >
  > & {
    requestedAt?: string | null;
    followUpOn?: string | null;
    openUntil?: string | null;
    requestedById?: UserId | null;
    headlinerId?: ActId | null;
    festivalId?: FestivalId | null;
    tourId?: TourId | null;
  };

async function replaceTimetable(tx: Tx, gigId: GigId, entries: TimetableEntryInput[]) {
  await tx.orm.TimetableEntry.where({ gigId }).deleteAll();
  const rows = entries.map((entry) => ({
    ...entry,
    start: optionalTime(entry.start),
    end: optionalTime(entry.end),
  }));
  await tx.orm.TimetableEntry.createAndCount(positioned(timetableEntryIdSchema, { gigId }, rows));
}

export async function insertGig(tx: Tx, gig: NewGig): Promise<GigId> {
  const id = newId(gigIdSchema);
  await tx.orm.Gig.create({
    id,
    ...gig,
    date: toDay(gig.date),
    answerBy: toDay(gig.answerBy ?? null),
    requestedAt: toDay(gig.requestedAt ?? null),
    followUpOn: toDay(gig.followUpOn ?? null),
    openUntil: toDay(gig.openUntil ?? null),
  });
  await replaceTimetable(tx, id, defaultTimetable);
  await addDefaultBackline(tx, id);
  await copyChecklistTemplate(tx, id);
  await relinkContacts(tx, id, { from: null, to: venueOwner(gig.venueId) });
  await relinkContacts(tx, id, { from: null, to: actOwner(gig.headlinerId ?? null) });
  await relinkContacts(tx, id, { from: null, to: festivalOwner(gig.festivalId ?? null) });
  return id;
}

export function createGig(db: Db, gig: NewGig): Promise<GigId> {
  return transaction(db, (tx) => insertGig(tx, gig));
}

export async function hasGig(tx: Tx, id: GigId): Promise<boolean> {
  return (await tx.orm.Gig.where({ id }).select("id").first()) !== null;
}

async function tourChangeLocked(tx: Tx, id: GigId, before: string | null, after: TourId | null) {
  if (before === after) {
    return false;
  }
  const locked = await booksLocked(tx, { gigId: id });
  return locked || (after !== null && (await isSettled(tx, { tourId: after })));
}

export type BasicsOutcome = "saved" | "notFound" | "booksLocked" | "dayNotOpenable";

export function updateBasics(db: Db, id: GigId, input: GigBasicsInput): Promise<BasicsOutcome> {
  return transaction(db, async (tx) => {
    const before = await tx.orm.Gig.where({ id })
      .select(
        "tourId",
        "ownTravel",
        "venueId",
        "headlinerId",
        "festivalId",
        "openUntil",
        "date",
        "answerBy",
        "requestedAt",
        "followUpOn",
        "status",
      )
      .first();
    if (!before) {
      return "notFound";
    }
    if (await tourChangeLocked(tx, id, before.tourId, input.tourId)) {
      return "booksLocked";
    }
    return saveBasics(tx, id, before, input);
  });
}

export type AnswerByResult = "updated" | "notFound" | "afterGig";

export function updateAnswerBy(
  db: Db,
  id: GigId,
  answerBy: string | null,
): Promise<AnswerByResult> {
  return transaction(db, async (tx) => {
    const gig = await tx.orm.Gig.where({ id }).select("date", "answerBy").first();
    if (gig === null) {
      return "notFound";
    }
    if (answerBy !== null && answerBy > dayText(gig.date)) {
      return "afterGig";
    }
    const reminder = answerBy === dayText(gig.answerBy) ? {} : { answerReminderSentAt: null };
    await tx.orm.Gig.where({ id }).updateFirst({ answerBy: toDay(answerBy), ...reminder });
    return "updated";
  });
}

export function updateTimetable(
  db: Db,
  id: GigId,
  entries: TimetableEntryInput[],
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, id))) {
      return false;
    }
    await replaceTimetable(tx, id, entries);
    return true;
  });
}

export function withDetail(db: Reader) {
  return db.orm.Gig.include("venue")
    .include("headliner", (act) => act.select("id", "name"))
    .include("festival", (festival) => festival.select("id", "name", "startDate", "endDate"))
    .include("contacts", (link) =>
      link.include("contact", (contact) =>
        contact
          .include("venues", (assigned) => assigned.select("venueId"))
          .include("acts", (assigned) => assigned.select("actId"))
          .include("festivals", (assigned) => assigned.select("festivalId")),
      ),
    )
    .include("cars", (link) => link.include("car"))
    .include("passengers", (seat) => seat.select("carId", "userId"))
    .include("timetable")
    .include("supportActs", (slot) => slot.include("act", (act) => act.select("name", "link")))
    .include("backline")
    .include("presaleLinks")
    .include("engineers", (link) =>
      link
        .select("userId", "share")
        .include("user", (engineer) =>
          engineer
            .where((user) => or(user.deletedAt.isNull(), user.deletedAt.isNotNull()))
            .select("id", "name", "email", "avatarUpdatedAt", "deletedAt"),
        ),
    )
    .include("closedBy", (user) => user.select("name"))
    .include("requestedBy", (user) => user.select("name"))
    .include("lodgings", (lodging) => lodging.include("guests", (guest) => guest.select("userId")))
    .include("rsvps", (rsvp) =>
      rsvp
        .select("userId", "answer")
        .include("user", (user) => user.select("id"))
        .include("answeredBy", (user) => user.select("name")),
    )
    .include("tour", (tour) =>
      tour
        .select("id", "name", "petrolPrice", "dieselPrice", "settledAt")
        .include("cars", (link) => link.include("car"))
        .include("gigs", (stop) =>
          stop
            .select("id", "title", "date", "status")
            .include("venue", (venue) => venue.select("name", "city")),
        ),
    );
}

export async function getGigNeighbours(db: Reader, id: GigId): Promise<GigNeighbours> {
  const rows = await db.orm.Gig.select("id", "title", "date", "status").all();
  const gigs = rows.map((gig) => ({
    ...gig,
    id: gigIdSchema.parse(gig.id),
    date: dayText(gig.date),
  }));
  return gigNeighboursSchema.parse(gigNeighbours(gigs, id));
}

export async function getGig(db: Reader, id: GigId): Promise<GigDetail | undefined> {
  const gig = await withDetail(db).where({ id }).first();
  if (!gig) {
    return;
  }
  return toGigDetail(gig);
}

export async function listTourGigs(db: Reader, tourId: TourId): Promise<GigDetail[]> {
  const rows = await withDetail(db)
    .where({ tourId })
    .orderBy((gig) => gig.date.asc())
    .orderBy((gig) => gig.id.asc())
    .all();
  return rows.map((row) => toGigDetail(row));
}

export async function listGigsBetween(
  db: Reader,
  from: Temporal.PlainDate,
  to: Temporal.PlainDate,
): Promise<GigDetail[]> {
  const rows = await withDetail(db)
    .where((gig) => gig.date.gte(from))
    .where((gig) => gig.date.lte(to))
    .orderBy((gig) => gig.date.asc())
    .orderBy((gig) => gig.id.asc())
    .all();
  return rows.map((row) => toGigDetail(row));
}

export async function listGigDates(
  db: Reader,
): Promise<{ id: GigId; date: string; status: GigDetail["basics"]["status"] }[]> {
  const rows = await db.orm.Gig.select("id", "date", "status").all();
  return rows.map(({ id, date, status }) => ({
    id: gigIdSchema.parse(id),
    date: dayText(date),
    status,
  }));
}
