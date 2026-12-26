import { moveOpenRequests } from "#lib/booking/server/request.service.js";
import { toContactSummary } from "#lib/contact/server/contact.mapper.js";
import { festivalIdSchema, venueIdSchema } from "#lib/ids.js";
import type { FestivalId, VenueId } from "#lib/ids.js";
import { dayText, toDay } from "#lib/server/clock.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byName, findByName } from "#lib/sort.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import { festivalYear } from "../festival";
import type { FestivalInput } from "../festival.schema";
import type { FestivalDetail, FestivalSummary } from "../festival.types";
import { toFestivalDetail, toFestivalSummary } from "./festival.mapper";

type NameTaken = "nameTaken";

async function nameTaken(tx: Tx, input: FestivalInput, ownId?: FestivalId): Promise<boolean> {
  const year = festivalYear(input);
  const rows = await tx.orm.Festival.select("id", "name", "startDate").all();
  const sameYear = rows.filter(
    (row) => row.id !== ownId && festivalYear({ startDate: dayText(row.startDate) }) === year,
  );
  return findByName(sameYear, input.name) !== undefined;
}

async function knownVenue(tx: Tx, venueId: VenueId | null): Promise<VenueId | null> {
  return venueId !== null && (await hasVenue(tx, venueId)) ? venueId : null;
}

function festivalColumns(input: FestivalInput) {
  return { ...input, startDate: toDay(input.startDate), endDate: toDay(input.endDate) };
}

export function createFestival(db: Db, input: FestivalInput): Promise<FestivalId | undefined> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input)) {
      return;
    }
    const id = newId(festivalIdSchema);
    await tx.orm.Festival.create({
      id,
      ...festivalColumns(input),
      venueId: await knownVenue(tx, input.venueId),
    });
    return id;
  });
}

export function updateFestival(
  db: Db,
  id: FestivalId,
  input: FestivalInput,
): Promise<boolean | NameTaken> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input, id)) {
      return "nameTaken";
    }
    const venueId = await knownVenue(tx, input.venueId);
    const columns = festivalColumns(input);
    if ((await tx.orm.Festival.where({ id }).updateFirst({ ...columns, venueId })) === null) {
      return false;
    }
    await moveOpenRequests(tx, { id, startDate: columns.startDate, endDate: columns.endDate });
    return true;
  });
}

export async function deleteFestival(db: Db, id: FestivalId): Promise<void> {
  await transaction(db, (tx) => tx.orm.Festival.where({ id }).deleteFirst());
}

export async function hasFestival(tx: Reader, id: FestivalId): Promise<boolean> {
  return (await tx.orm.Festival.where({ id }).select("id").first()) !== null;
}

export type FestivalSpan = {
  id: FestivalId;
  name: string;
  startDate: string;
  endDate: string;
  venueId: VenueId | null;
};

export async function festivalSpan(db: Reader, id: FestivalId): Promise<FestivalSpan | undefined> {
  const row = await db.orm.Festival.where({ id })
    .select("id", "name", "startDate", "endDate", "venueId")
    .first();
  if (!row) {
    return;
  }
  return {
    ...row,
    id: festivalIdSchema.parse(row.id),
    venueId: venueIdSchema.nullable().parse(row.venueId),
    startDate: dayText(row.startDate),
    endDate: dayText(row.endDate),
  };
}

export async function listFestivals(db: Reader): Promise<FestivalSummary[]> {
  const rows = await db.orm.Festival.select("id", "name", "startDate", "endDate")
    .include("venue", (venue) => venue.select("id", "name", "city"))
    .all();
  return rows
    .map((row) => toFestivalSummary(row))
    .toSorted((a, b) => a.startDate.localeCompare(b.startDate) || byName(a, b));
}

export async function getFestival(db: Reader, id: FestivalId): Promise<FestivalDetail | undefined> {
  const row = await db.orm.Festival.where({ id })
    .include("venue", (venue) => venue.select("id", "name", "city"))
    .include("contacts", (link) =>
      link.include("contact", (contact) =>
        contact
          .include("venues", (assigned) => assigned.select("venueId"))
          .include("acts", (assigned) => assigned.select("actId"))
          .include("festivals", (assigned) => assigned.select("festivalId")),
      ),
    )
    .include("gigs", (gig) => gig.select("id", "title", "date", "status"))
    .first();
  if (!row) {
    return;
  }
  const { contacts, gigs, ...festival } = row;
  return toFestivalDetail(festival, {
    contacts: contacts
      .flatMap(({ contact }) => (contact ? [toContactSummary(contact)] : []))
      .toSorted(byName),
    gigs,
  });
}
