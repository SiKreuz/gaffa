import { toGigContact } from "#lib/contact/server/contact.mapper.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byName, byPosition, compareText } from "#lib/sort.js";
import { toTourLeg } from "#lib/tour/server/tour.mapper.js";
import { toCar } from "#lib/travel/server/car.mapper.js";
import { toVenue } from "#lib/venue/server/venue.mapper.js";

import type { SupportActInput, TimetableEntryInput } from "../gig.schema";
import { gigDetailSchema, gigSummarySchema } from "../gig.types";
import type { GigDetail, GigSummary } from "../gig.types";

type GigScalars = Scalars<Models.Gig>;
type VenueLabelRow = Pick<Scalars<Models.Venue>, "name" | "city">;

type GigSummaryRow = Pick<GigScalars, "id" | "title" | "date" | "status" | "type"> & {
  venue: VenueLabelRow | null;
  timetable: Pick<Scalars<Models.TimetableEntry>, "kind" | "start">[];
  setlist: unknown[];
};

type GigRow = GigScalars & {
  venue: Scalars<Models.Venue> | null;
  tour:
    | (Pick<Scalars<Models.Tour>, "id" | "name"> & {
        gigs: (Pick<GigScalars, "id" | "title" | "date"> & { venue: VenueLabelRow | null })[];
      })
    | null;
  contacts: (Scalars<Models.GigContact> & { contact: Scalars<Models.Contact> })[];
  cars: { car: Scalars<Models.Car> }[];
  timetable: Scalars<Models.TimetableEntry>[];
  supportActs: Scalars<Models.SupportAct>[];
  backline: Scalars<Models.BacklineItem>[];
  presaleLinks: Scalars<Models.PresaleLink>[];
  soundEngineer: Pick<Scalars<Models.SoundEngineer>, "id" | "name" | "phone" | "email"> | null;
};

const startOf = (row: GigSummaryRow, kind: string) =>
  row.timetable.find((entry) => entry.kind === kind)?.start ?? "";

export function toGigSummary(row: GigSummaryRow): GigSummary {
  return gigSummarySchema.parse({
    id: row.id,
    title: row.title,
    date: row.date,
    status: row.status,
    type: row.type,
    venue: row.venue ? { name: row.venue.name, city: row.venue.city } : null,
    getIn: startOf(row, "getin"),
    showTime: startOf(row, "show"),
    hasSetlist: row.setlist.length > 0,
  });
}

function toBasics(row: GigRow) {
  return {
    title: row.title,
    date: row.date,
    status: row.status,
    type: row.type,
    notes: row.notes,
    venueId: row.venueId,
    tourId: row.tourId,
  };
}

function toTimetable(row: GigRow) {
  return row.timetable.toSorted(byPosition).map((entry) => ({
    id: entry.id,
    kind: entry.kind,
    start: entry.start,
    end: entry.end,
    label: entry.label,
    fixed: entry.fixed === 1,
  }));
}

function toLineup(row: GigRow) {
  return row.supportActs.toSorted(byPosition).map((act) => ({
    id: act.id,
    name: act.name,
    link: act.link,
    contact: act.contact,
    stageTime: act.stageTime,
    sharesBackline: act.sharesBackline === 1,
  }));
}

function toDeal(row: GigRow) {
  return {
    dealType: row.dealType,
    fee: row.fee,
    doorPercent: row.doorPercent,
    costs: row.costs,
    rent: row.rent,
    deposit: row.deposit,
    ticketPresale: row.ticketPresale,
    ticketDoor: row.ticketDoor,
    expectedAttendance: row.expectedAttendance,
    invoiceStatus: row.invoiceStatus,
    gemaReported: row.gemaReported === 1,
    dealNotes: row.dealNotes,
    presaleLinks: row.presaleLinks
      .toSorted(byPosition)
      .map((link) => ({ id: link.id, label: link.label, url: link.url })),
  };
}

function toTravel(row: GigRow) {
  return {
    distanceKm: row.distanceKm,
    durationMin: row.durationMin,
    returnKm: row.returnKm,
    returnMin: row.returnMin,
    people: row.people,
    petrolPrice: row.petrolPrice,
    dieselPrice: row.dieselPrice,
    tolls: row.tolls,
    cars: row.cars.map((link) => toCar(link.car)).toSorted(byName),
  };
}

function toTech(row: GigRow) {
  const engineer = row.soundEngineer;
  return {
    soundEngineer: engineer
      ? { id: engineer.id, name: engineer.name, phone: engineer.phone, email: engineer.email }
      : null,
    houseEngineer: row.houseEngineer === 1,
    riderSent: row.riderSent === 1,
    stagePlotSent: row.stagePlotSent === 1,
    inputListSent: row.inputListSent === 1,
    techNotes: row.techNotes,
    backline: row.backline.toSorted(byPosition).map((item) => ({
      id: item.id,
      name: item.name,
      provider: item.provider,
      note: item.note,
    })),
  };
}

function toHospitality(row: GigRow) {
  return {
    catering: row.catering === 1,
    drinks: row.drinks,
    buyout: row.buyout,
    hospitalityNotes: row.hospitalityNotes,
  };
}

function toAccommodation(row: GigRow) {
  return {
    accommodationType: row.accommodationType,
    accommodationName: row.accommodationName,
    accommodationAddress: row.accommodationAddress,
    accommodationLink: row.accommodationLink,
    beds: row.beds,
    checkIn: row.checkIn,
    breakfast: row.breakfast === 1,
    accommodationPaid: row.accommodationPaid === 1,
    accommodationNotes: row.accommodationNotes,
  };
}

export function toGigDetail(row: GigRow): GigDetail {
  return gigDetailSchema.parse({
    id: row.id,
    basics: toBasics(row),
    venue: row.venue ? toVenue(row.venue) : null,
    tourLeg: row.tour ? toTourLeg(row.tour, row.id) : null,
    timetable: toTimetable(row),
    lineup: toLineup(row),
    contacts: row.contacts
      .map((link) => toGigContact(link))
      .toSorted((a, b) => compareText(a.contact.name, b.contact.name)),
    deal: toDeal(row),
    travel: toTravel(row),
    tech: toTech(row),
    hospitality: toHospitality(row),
    accommodation: toAccommodation(row),
  });
}

export function toTimetableRows(entries: TimetableEntryInput[]) {
  return entries.map((entry) => ({ ...entry, fixed: entry.fixed ? 1 : 0 }));
}

export function toSupportActRows(acts: SupportActInput[]) {
  return acts.map((act) => ({ ...act, sharesBackline: act.sharesBackline ? 1 : 0 }));
}
