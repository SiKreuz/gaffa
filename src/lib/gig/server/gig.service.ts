import { getContact } from "#lib/contact/server/contact.service.js";
import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { compareText } from "#lib/sort.js";
import { addDefaultBackline } from "#lib/tech/server/tech.service.js";
import { addStandardCars } from "#lib/travel/server/travel.service.js";

import { defaultTimetable } from "../gig";
import type {
  GigBasicsInput,
  LinkContactInput,
  SupportActInput,
  TimetableEntryInput,
} from "../gig.schema";
import type { GigDetail, GigSummary } from "../gig.types";
import { toGigSummary, toSupportActRows, toTimetableRows } from "./gig.mapper";
import { toGigDetail } from "./gigDetail.mapper";

export type NewGig = Pick<GigBasicsInput, "title" | "date" | "status" | "venueId">;

async function replaceTimetable(tx: Tx, gigId: string, entries: TimetableEntryInput[]) {
  await tx.orm.TimetableEntry.where({ gigId }).deleteAll();
  await tx.orm.TimetableEntry.createAndCount(positioned({ gigId }, toTimetableRows(entries)));
}

export function createGig(db: Db, gig: NewGig): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Gig.create({ id, ...gig });
    await replaceTimetable(tx, id, defaultTimetable);
    await addDefaultBackline(tx, id);
    await addStandardCars(tx, id);
    return id;
  });
}

export async function hasGig(tx: Tx, id: string): Promise<boolean> {
  return (await tx.orm.Gig.where({ id }).select("id").first()) !== null;
}

export function updateBasics(db: Db, id: string, input: GigBasicsInput): Promise<boolean> {
  return transaction(db, async (tx) => (await tx.orm.Gig.where({ id }).update(input)) !== null);
}

export function updateTimetable(
  db: Db,
  id: string,
  entries: TimetableEntryInput[],
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, id))) return false;
    await replaceTimetable(tx, id, entries);
    return true;
  });
}

export function updateLineup(db: Db, gigId: string, acts: SupportActInput[]): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId))) return false;
    await tx.orm.SupportAct.where({ gigId }).deleteAll();
    await tx.orm.SupportAct.createAndCount(positioned({ gigId }, toSupportActRows(acts)));
    return true;
  });
}

export function linkContact(
  db: Db,
  gigId: string,
  { contactId, role }: LinkContactInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId)) || (await getContact(tx, contactId)) === undefined) {
      return false;
    }
    await tx.orm.GigContact.where({ gigId, contactId }).delete();
    await tx.orm.GigContact.create({ gigId, contactId, role });
    return true;
  });
}

export async function unlinkContact(db: Db, gigId: string, contactId: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.GigContact.where({ gigId, contactId }).delete());
}

export async function deleteGig(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).delete());
}

export async function getGig(db: Reader, id: string): Promise<GigDetail | undefined> {
  const gig = await db.orm.Gig.where({ id })
    .include("venue")
    .include("contacts", (link) => link.include("contact"))
    .include("cars", (link) => link.include("car"))
    .include("timetable")
    .include("supportActs")
    .include("backline")
    .include("presaleLinks")
    .include("soundEngineer", (engineer) => engineer.select("id", "name", "phone", "email"))
    .include("tour", (tour) =>
      tour
        .select("id", "name")
        .include("gigs", (stop) =>
          stop
            .select("id", "title", "date")
            .include("venue", (venue) => venue.select("name", "city")),
        ),
    )
    .first();
  if (!gig) return;
  return toGigDetail(gig);
}

export async function listGigs(db: Reader): Promise<GigSummary[]> {
  const gigs = await db.orm.Gig.select("id", "title", "date", "status", "type")
    .include("venue", (venue) => venue.select("name", "city"))
    .include("timetable", (entry) => entry.select("kind", "start"))
    .include("setlist", (entry) => entry.select("id"))
    .all();
  return gigs
    .map((gig) => toGigSummary(gig))
    .toSorted((a, b) => a.date.localeCompare(b.date) || compareText(a.title, b.title));
}
