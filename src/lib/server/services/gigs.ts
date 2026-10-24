import {
  accommodationTypes,
  backlineProviders,
  dealTypes,
  fuelTypes,
  gigStatuses,
  gigTypes,
  invoiceStatuses,
  keyOf,
  timetableKinds,
} from "#lib/labels.js";
import { legOf } from "#lib/tour.js";

import { transaction } from "../db";
import type { Db, Reader, Tx } from "../db";
import type {
  GigBasics,
  NewGig,
  TimetableRow,
  SupportActRow,
  BacklineRow,
  PresaleLinkRow,
  DealInput,
  TravelInput,
  TechInput,
  HospitalityInput,
  AccommodationInput,
} from "./gigInputs";

export const defaultTimetable: TimetableRow[] = [
  { kind: "getin", start: "", end: "", label: "", fixed: 1 },
  { kind: "soundcheck", start: "", end: "", label: "", fixed: 0 },
  { kind: "einlass", start: "", end: "", label: "", fixed: 0 },
  { kind: "show", start: "", end: "", label: "", fixed: 0 },
];

export const defaultBackline: BacklineRow[] = ["Drumset", "PA"].map((name) => ({
  name,
  provider: "unklar",
  note: "",
}));

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;

async function replaceTimetable(tx: Tx, gigId: string, rows: TimetableRow[]) {
  await tx.orm.TimetableEntry.where({ gigId }).deleteAll();
  await tx.orm.TimetableEntry.createAndCount(
    rows.map((row, position) => ({ id: Bun.randomUUIDv7(), gigId, position, ...row })),
  );
}

async function replaceBackline(tx: Tx, gigId: string, rows: BacklineRow[]) {
  await tx.orm.BacklineItem.where({ gigId }).deleteAll();
  await tx.orm.BacklineItem.createAndCount(
    rows.map((row, position) => ({ id: Bun.randomUUIDv7(), gigId, position, ...row })),
  );
}

async function replacePresaleLinks(tx: Tx, gigId: string, rows: PresaleLinkRow[]) {
  await tx.orm.PresaleLink.where({ gigId }).deleteAll();
  await tx.orm.PresaleLink.createAndCount(
    rows.map((row, position) => ({ id: Bun.randomUUIDv7(), gigId, position, ...row })),
  );
}

async function replaceCars(tx: Tx, gigId: string, carIds: string[]) {
  await tx.orm.GigCar.where({ gigId }).deleteAll();
  await tx.orm.GigCar.createAndCount([...new Set(carIds)].map((carId) => ({ gigId, carId })));
}

export function createGig(db: Db, gig: NewGig): Promise<string> {
  return transaction(db, async (tx) => {
    const id = Bun.randomUUIDv7();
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

export async function updateGig(
  db: Db,
  id: string,
  input: GigBasics | HospitalityInput | AccommodationInput,
) {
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

export async function updateTimetable(db: Db, id: string, rows: TimetableRow[]) {
  await transaction(db, (tx) => replaceTimetable(tx, id, rows));
}

export async function updateSupportActs(db: Db, gigId: string, rows: SupportActRow[]) {
  await transaction(db, async (tx) => {
    await tx.orm.SupportAct.where({ gigId }).deleteAll();
    await tx.orm.SupportAct.createAndCount(
      rows.map((row, position) => ({ id: Bun.randomUUIDv7(), gigId, position, ...row })),
    );
  });
}

export async function linkContact(db: Db, gigId: string, contactId: string, role: string) {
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

export async function getGig(db: Reader, id: string) {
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
  const { tour, ...rest } = gig;
  return {
    ...rest,
    tourLeg: tour ? tourLegOf(tour, gig.id) : null,
    status: keyOf(gigStatuses, gig.status),
    type: keyOf(gigTypes, gig.type),
    dealType: keyOf(dealTypes, gig.dealType),
    invoiceStatus: keyOf(invoiceStatuses, gig.invoiceStatus),
    accommodationType: keyOf(accommodationTypes, gig.accommodationType),
    cars: gig.cars
      .map((link) => ({ ...link.car, fuel: keyOf(fuelTypes, link.car.fuel) }))
      .toSorted((a, b) => a.name.localeCompare(b.name, "de")),
    contacts: gig.contacts.toSorted((a, b) => a.contact.name.localeCompare(b.contact.name, "de")),
    timetable: gig.timetable
      .toSorted(byPosition)
      .map((entry) => ({ ...entry, kind: keyOf(timetableKinds, entry.kind) })),
    supportActs: gig.supportActs.toSorted(byPosition),
    backline: gig.backline
      .toSorted(byPosition)
      .map((item) => ({ ...item, provider: keyOf(backlineProviders, item.provider) })),
    presaleLinks: gig.presaleLinks.toSorted(byPosition),
  };
}

function tourLegOf(
  tour: {
    id: string;
    name: string;
    gigs: {
      id: string;
      title: string;
      date: string;
      venue: { name: string; city: string } | null;
    }[];
  },
  gigId: string,
) {
  const { from, returnsHome } = legOf(tour.gigs, gigId);
  return {
    tour: { id: tour.id, name: tour.name },
    from: from === null ? null : { id: from.id, title: from.title, venue: from.venue },
    returnsHome,
  };
}

export type GigDetail = NonNullable<Awaited<ReturnType<typeof getGig>>>;

export async function listGigs(db: Reader) {
  const gigs = await db.orm.Gig.select("id", "title", "date", "status", "type", "dealType", "fee")
    .include("venue", (venue) => venue.select("id", "name", "city"))
    .include("timetable", (entry) => entry.select("kind", "start", "fixed"))
    .include("setlist", (entry) => entry.select("id"))
    .all();
  return gigs
    .map(({ timetable, setlist, ...gig }) => ({
      ...gig,
      status: keyOf(gigStatuses, gig.status),
      type: keyOf(gigTypes, gig.type),
      dealType: keyOf(dealTypes, gig.dealType),
      getIn: timetable.find((entry) => entry.kind === "getin")?.start ?? "",
      showTime: timetable.find((entry) => entry.kind === "show")?.start ?? "",
      hasSetlist: setlist.length > 0,
    }))
    .toSorted((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, "de"));
}

export type GigSummary = Awaited<ReturnType<typeof listGigs>>[number];
