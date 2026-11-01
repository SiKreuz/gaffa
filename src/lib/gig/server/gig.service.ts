import { copyChecklistTemplate } from "#lib/checklist/server/checklist.service.js";
import { getContact } from "#lib/contact/server/contact.service.js";
import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { addDefaultBackline } from "#lib/tech/server/tech.service.js";

import { defaultTimetable } from "../gig";
import type {
  GigBasicsInput,
  LinkContactInput,
  SupportActInput,
  TimetableEntryInput,
} from "../gig.schema";
import type { GigDetail } from "../gig.types";
import { toSupportActRows, toTimetableRows } from "./gig.mapper";
import { toGigDetail } from "./gigDetail.mapper";
import { changeTour } from "./gigTour.service";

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
    await copyChecklistTemplate(tx, id);
    return id;
  });
}

export async function hasGig(tx: Tx, id: string): Promise<boolean> {
  return (await tx.orm.Gig.where({ id }).select("id").first()) !== null;
}

export function updateBasics(db: Db, id: string, input: GigBasicsInput): Promise<boolean> {
  return transaction(db, async (tx) => {
    const before = await tx.orm.Gig.where({ id }).select("tourId", "ownTravel").first();
    if (!before) return false;
    if (before.tourId !== input.tourId) await changeTour(tx, id, before, input.tourId);
    await tx.orm.Gig.where({ id }).update(input);
    return true;
  });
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
  { contactId, roles }: LinkContactInput,
): Promise<boolean> {
  return transaction(db, async (tx) => {
    if (!(await hasGig(tx, gigId)) || (await getContact(tx, contactId)) === undefined) {
      return false;
    }
    await tx.orm.GigContact.where({ gigId, contactId }).delete();
    await tx.orm.GigContact.create({ gigId, contactId, roles: JSON.stringify(roles) });
    return true;
  });
}

export async function unlinkContact(db: Db, gigId: string, contactId: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.GigContact.where({ gigId, contactId }).delete());
}

export async function deleteGig(db: Db, id: string): Promise<void> {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).delete());
}

export function withDetail(db: Reader) {
  return db.orm.Gig.include("venue")
    .include("contacts", (link) => link.include("contact"))
    .include("cars", (link) => link.include("car"))
    .include("timetable")
    .include("supportActs")
    .include("backline")
    .include("presaleLinks")
    .include("soundEngineer", (engineer) => engineer.select("id", "name", "phone", "email"))
    .include("rsvps", (rsvp) =>
      rsvp.select("userId", "answer").include("user", (user) => user.select("active")),
    )
    .include("tour", (tour) =>
      tour
        .select("id", "name", "petrolPrice", "dieselPrice")
        .include("cars", (link) => link.include("car"))
        .include("gigs", (stop) =>
          stop
            .select("id", "title", "date")
            .include("venue", (venue) => venue.select("name", "city")),
        ),
    );
}

export async function getGig(db: Reader, id: string): Promise<GigDetail | undefined> {
  const gig = await withDetail(db).where({ id }).first();
  if (!gig) return;
  return toGigDetail(gig);
}
