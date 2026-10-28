import type { z } from "zod";

import type {
  accommodationSchema,
  dealSchema,
  hospitalitySchema,
  techSchema,
  travelSchema,
} from "#lib/forms.js";
import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Reader, Tx } from "#lib/server/db.js";
import { compareText } from "#lib/sort.js";

import { defaultBackline, defaultTimetable } from "../gig";
import type {
  GigBasicsInput,
  LinkContactInput,
  SupportActInput,
  TimetableEntryInput,
} from "../gig.schema";
import type { GigDetail, GigSummary } from "../gig.types";
import { toGigDetail, toGigSummary, toSupportActRows, toTimetableRows } from "./gig.mapper";

export type NewGig = Pick<GigBasicsInput, "title" | "date" | "status" | "venueId">;
type DealInput = z.output<typeof dealSchema>;
type TravelInput = z.output<typeof travelSchema>;
type TechInput = z.output<typeof techSchema>;
type HospitalityInput = z.output<typeof hospitalitySchema>;
type AccommodationInput = z.output<typeof accommodationSchema>;

async function replaceTimetable(tx: Tx, gigId: string, entries: TimetableEntryInput[]) {
  await tx.orm.TimetableEntry.where({ gigId }).deleteAll();
  await tx.orm.TimetableEntry.createAndCount(positioned({ gigId }, toTimetableRows(entries)));
}

async function replaceBackline(tx: Tx, gigId: string, rows: TechInput["backline"]) {
  await tx.orm.BacklineItem.where({ gigId }).deleteAll();
  await tx.orm.BacklineItem.createAndCount(positioned({ gigId }, rows));
}

async function replacePresaleLinks(tx: Tx, gigId: string, rows: DealInput["presaleLinks"]) {
  await tx.orm.PresaleLink.where({ gigId }).deleteAll();
  await tx.orm.PresaleLink.createAndCount(positioned({ gigId }, rows));
}

async function replaceCars(tx: Tx, gigId: string, carIds: string[]) {
  await tx.orm.GigCar.where({ gigId }).deleteAll();
  await tx.orm.GigCar.createAndCount([...new Set(carIds)].map((carId) => ({ gigId, carId })));
}

export function createGig(db: Db, gig: NewGig): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Gig.create({ id, ...gig });
    await replaceTimetable(tx, id, defaultTimetable);
    await replaceBackline(tx, id, defaultBackline);
    const cars = await tx.orm.Car.where({ standard: 1 }).select("id").all();
    await replaceCars(
      tx,
      id,
      cars.map((car) => car.id),
    );
    return id;
  });
}

export async function updateBasics(db: Db, id: string, input: GigBasicsInput) {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).update(input));
}

export async function updateHospitality(db: Db, id: string, input: HospitalityInput) {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).update(input));
}

export async function updateAccommodation(db: Db, id: string, input: AccommodationInput) {
  await transaction(db, (tx) => tx.orm.Gig.where({ id }).update(input));
}

export async function updateTravel(db: Db, id: string, { carIds, ...travel }: TravelInput) {
  await transaction(db, async (tx) => {
    await tx.orm.Gig.where({ id }).update(travel);
    await replaceCars(tx, id, carIds);
  });
}

export async function updateDeal(db: Db, id: string, { presaleLinks, ...deal }: DealInput) {
  await transaction(db, async (tx) => {
    await tx.orm.Gig.where({ id }).update(deal);
    await replacePresaleLinks(tx, id, presaleLinks);
  });
}

export async function updateTech(db: Db, id: string, { backline, ...tech }: TechInput) {
  await transaction(db, async (tx) => {
    await tx.orm.Gig.where({ id }).update(tech);
    await replaceBackline(tx, id, backline);
  });
}

export async function updateTimetable(db: Db, id: string, entries: TimetableEntryInput[]) {
  await transaction(db, (tx) => replaceTimetable(tx, id, entries));
}

export async function updateLineup(db: Db, gigId: string, acts: SupportActInput[]) {
  await transaction(db, async (tx) => {
    await tx.orm.SupportAct.where({ gigId }).deleteAll();
    await tx.orm.SupportAct.createAndCount(positioned({ gigId }, toSupportActRows(acts)));
  });
}

export async function linkContact(db: Db, gigId: string, { contactId, role }: LinkContactInput) {
  await transaction(db, async (tx) => {
    await tx.orm.GigContact.where({ gigId, contactId }).delete();
    await tx.orm.GigContact.create({ gigId, contactId, role });
  });
}

export async function unlinkContact(db: Db, gigId: string, contactId: string) {
  await transaction(db, (tx) => tx.orm.GigContact.where({ gigId, contactId }).delete());
}

export async function deleteGig(db: Db, id: string) {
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
