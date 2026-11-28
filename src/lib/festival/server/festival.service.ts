import { toContactSummary } from "#lib/contact/server/contact.mapper.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { byName, findByName } from "#lib/sort.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import { festivalYear } from "../festival";
import type { FestivalInput } from "../festival.schema";
import type { FestivalDetail, FestivalSummary } from "../festival.types";
import { toFestivalDetail, toFestivalSummary } from "./festival.mapper";

type NameTaken = "nameTaken";

async function nameTaken(tx: Tx, input: FestivalInput, ownId?: string): Promise<boolean> {
  const year = festivalYear(input);
  const rows = await tx.orm.Festival.select("id", "name", "startDate").all();
  const sameYear = rows.filter((row) => row.id !== ownId && festivalYear(row) === year);
  return findByName(sameYear, input.name) !== undefined;
}

async function knownVenue(tx: Tx, venueId: string | null): Promise<string | null> {
  return venueId !== null && (await hasVenue(tx, venueId)) ? venueId : null;
}

export function createFestival(db: Db, input: FestivalInput): Promise<string | undefined> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input)) {
      return;
    }
    const id = newId();
    await tx.orm.Festival.create({ id, ...input, venueId: await knownVenue(tx, input.venueId) });
    return id;
  });
}

export function updateFestival(
  db: Db,
  id: string,
  input: FestivalInput,
): Promise<boolean | NameTaken> {
  return transaction(db, async (tx) => {
    if (await nameTaken(tx, input, id)) {
      return "nameTaken";
    }
    const venueId = await knownVenue(tx, input.venueId);
    return (await tx.orm.Festival.where({ id }).update({ ...input, venueId })) !== null;
  });
}

export async function deleteFestival(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Festival.where({ id }).delete());
}

export async function hasFestival(tx: Reader, id: string): Promise<boolean> {
  return (await tx.orm.Festival.where({ id }).select("id").first()) !== null;
}

export async function festivalSite(
  db: Reader,
  id: string,
): Promise<{ id: string; venueId: string | null } | undefined> {
  return (await db.orm.Festival.where({ id }).select("id", "venueId").first()) ?? undefined;
}

export async function listFestivals(db: Reader): Promise<FestivalSummary[]> {
  const rows = await db.orm.Festival.select("id", "name", "startDate", "endDate")
    .include("venue", (venue) => venue.select("id", "name", "city"))
    .all();
  return rows
    .map((row) => toFestivalSummary(row))
    .toSorted((a, b) => a.startDate.localeCompare(b.startDate) || byName(a, b));
}

export async function getFestival(db: Reader, id: string): Promise<FestivalDetail | undefined> {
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
