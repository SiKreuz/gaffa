import { toGigContact } from "#lib/contact/server/contact.mapper.js";
import type { ContactRow } from "#lib/contact/server/contact.mapper.js";
import { countable } from "#lib/countable.js";
import { toGigDeal } from "#lib/deal/server/deal.mapper.js";
import {
  toGigAccommodation,
  toGigHospitality,
} from "#lib/hospitality/server/hospitality.mapper.js";
import { dayText, timeText, toDate, toNullableDate } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition, compareText } from "#lib/sort.js";
import { toGigTech } from "#lib/tech/server/tech.mapper.js";
import type { EngineerLinkRow } from "#lib/tech/server/tech.mapper.js";
import { toTourLeg } from "#lib/tour/server/tour.mapper.js";
import { toGigTravel, toTravelDefaults } from "#lib/travel/server/travel.mapper.js";
import type { TravelDefaultsRow } from "#lib/travel/server/travel.mapper.js";
import { toVenue } from "#lib/venue/server/venue.mapper.js";

import { inTimetableOrder } from "../daysheet";
import { gigDetailSchema } from "../gig.types";
import type { GigDetail } from "../gig.types";

type GigScalars = Scalars<Models.Gig>;
type VenueLabelRow = Pick<Scalars<Models.Venue>, "name" | "city">;

type GigRow = GigScalars & {
  venue: Scalars<Models.Venue> | null;
  headliner: Pick<Scalars<Models.Act>, "id" | "name"> | null;
  festival: Pick<Scalars<Models.Festival>, "id" | "name" | "startDate" | "endDate"> | null;
  tour:
    | (Pick<Scalars<Models.Tour>, "id" | "name" | "settledAt"> &
        TravelDefaultsRow & {
          gigs: (Pick<GigScalars, "id" | "title" | "date" | "status"> & {
            venue: VenueLabelRow | null;
          })[];
        })
    | null;
  contacts: (Scalars<Models.GigContact> & { contact: ContactRow | null })[];
  cars: { car: Scalars<Models.Car> }[];
  passengers: Pick<Scalars<Models.CarPassenger>, "carId" | "userId">[];
  timetable: Scalars<Models.TimetableEntry>[];
  supportActs: (Scalars<Models.SupportAct> & {
    act: Pick<Scalars<Models.Act>, "name" | "link"> | null;
  })[];
  backline: Scalars<Models.BacklineItem>[];
  presaleLinks: Scalars<Models.PresaleLink>[];
  engineers: EngineerLinkRow[];
  closedBy: Pick<Scalars<Models.User>, "name"> | null;
  requestedBy: Pick<Scalars<Models.User>, "name"> | null;
  lodgings: (Scalars<Models.Lodging> & {
    guests: Pick<Scalars<Models.LodgingGuest>, "userId">[];
  })[];
  rsvps: (Pick<Scalars<Models.GigRsvp>, "userId" | "answer"> & {
    user: Pick<Scalars<Models.User>, "id"> | null;
    answeredBy: Pick<Scalars<Models.User>, "name"> | null;
  })[];
};

function toBasics(row: GigRow) {
  return {
    title: row.title,
    date: dayText(row.date),
    status: row.status,
    type: row.type,
    notes: row.notes,
    venueId: row.venueId,
    tourId: row.tourId,
    headlinerId: row.headlinerId,
    festivalId: row.festivalId,
    openUntil: dayText(row.openUntil),
    answerBy: dayText(row.answerBy),
  };
}

function toTimetable(row: GigRow) {
  return inTimetableOrder(
    row.timetable.toSorted(byPosition).map((entry) => ({
      id: entry.id,
      kind: entry.kind,
      start: timeText(entry.start),
      end: timeText(entry.end),
      label: entry.label,
      fixed: entry.fixed,
    })),
  );
}

function toLineup(row: GigRow) {
  return row.supportActs.toSorted(byPosition).map((act) => ({
    id: act.id,
    actId: act.actId,
    name: act.act?.name,
    link: act.act?.link,
    stageTime: timeText(act.stageTime),
    sharesBackline: act.sharesBackline,
    fee: act.fee,
  }));
}

function toRsvps(row: GigRow) {
  return row.rsvps
    .filter((rsvp) => rsvp.user !== null)
    .map((rsvp) => ({
      userId: rsvp.userId,
      answer: rsvp.answer,
      answeredBy: rsvp.answeredBy?.name ?? null,
    }));
}

function toClosure(row: GigRow) {
  if (row.closedAt === null) {
    return null;
  }
  return {
    at: toDate(row.closedAt),
    by: row.closedBy?.name ?? null,
    reason: row.closeReason ?? "",
  };
}

function toRequest(row: GigRow) {
  if (row.requestedAt === null && row.requestOutcome === null) {
    return null;
  }
  return {
    requestedAt: dayText(row.requestedAt),
    requestedBy: row.requestedBy?.name ?? null,
    followUpOn: dayText(row.followUpOn),
    outcome: row.requestOutcome,
    to: row.requestTo,
    venueToldAt: toNullableDate(row.venueToldAt),
    venueAcceptedAt: toNullableDate(row.venueAcceptedAt),
  };
}

function toPlanned(row: GigRow) {
  if (row.plannedAt === null) {
    return null;
  }
  return {
    income: countable(row.plannedIncome),
    travel: countable(row.plannedTravel),
    support: countable(row.plannedSupport),
    rent: countable(row.plannedRent),
    people: row.plannedPeople ?? 0,
    at: toDate(row.plannedAt),
  };
}

export function toGigDetail(row: GigRow): GigDetail {
  const id = gigDetailSchema.shape.id.parse(row.id);
  const tourTravel = row.tour ? toTravelDefaults(row.tour) : null;
  return gigDetailSchema.parse({
    id,
    basics: toBasics(row),
    venue: row.venue ? toVenue(row.venue) : null,
    headliner: row.headliner && { id: row.headliner.id, name: row.headliner.name },
    festival: row.festival && {
      id: row.festival.id,
      name: row.festival.name,
      startDate: dayText(row.festival.startDate),
      endDate: dayText(row.festival.endDate),
    },
    tourLeg: row.tour && tourTravel ? toTourLeg(row.tour, id, tourTravel) : null,
    timetable: toTimetable(row),
    lineup: toLineup(row),
    contacts: row.contacts
      .flatMap(({ contact, ...link }) => (contact ? [toGigContact({ ...link, contact })] : []))
      .toSorted((a, b) => compareText(a.contact.name, b.contact.name)),
    deal: toGigDeal(row),
    travel: toGigTravel(row, tourTravel),
    tech: toGigTech(row),
    hospitality: toGigHospitality(row),
    accommodation: toGigAccommodation(row),
    rsvps: toRsvps(row),
    announcedAt: toNullableDate(row.announcedAt),
    requestAnnouncedAt: toNullableDate(row.requestAnnouncedAt),
    answerReminderSentAt: toNullableDate(row.answerReminderSentAt),
    closure: toClosure(row),
    request: toRequest(row),
    planned: toPlanned(row),
    engineerShares: row.engineers.flatMap(({ userId, share }) =>
      share === null ? [] : [{ userId, amount: share }],
    ),
    settled: row.settledAt !== null || (row.tour?.settledAt ?? null) !== null,
  });
}
