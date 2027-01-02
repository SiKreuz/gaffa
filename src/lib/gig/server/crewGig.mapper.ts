import type { UserId } from "#lib/ids.js";
import { comingIds } from "#lib/rsvp/roster.js";
import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";
import type { Settings } from "#lib/settings/settings.types.js";
import { byPosition } from "#lib/sort.js";

import { crewGigSchema, crewGigSummarySchema, daySheetGigSchema } from "../crewGig.types";
import type { CrewGig, CrewGigSummary, DaySheetGig } from "../crewGig.types";
import { gigFigures } from "../gig";
import type { GigDetail } from "../gig.types";
import { isSettled } from "../status";
import { startOf } from "./gig.mapper";

type CarLinkRow = Pick<Scalars<Models.GigCar>, "carId">;

type CrewGigRow = Pick<
  Scalars<Models.Gig>,
  "id" | "title" | "date" | "status" | "accommodationNotNeeded" | "ownTravel" | "settledAt"
> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
  tour: (Pick<Scalars<Models.Tour>, "id" | "name" | "settledAt"> & { cars: CarLinkRow[] }) | null;
  cars: CarLinkRow[];
  passengers: (Pick<Scalars<Models.CarPassenger>, "carId" | "userId"> & {
    car: Pick<Scalars<Models.Car>, "name"> | null;
  })[];
  timetable: Pick<Scalars<Models.TimetableEntry>, "position" | "kind" | "start">[];
  lodgings: (Pick<Scalars<Models.Lodging>, "position" | "name" | "type"> & {
    guests: Pick<Scalars<Models.LodgingGuest>, "userId">[];
  })[];
  crewAnswers: Pick<Scalars<Models.CrewAnswer>, "answer">[];
};

function sleepsAt(row: CrewGigRow, userId: UserId) {
  const spots = row.lodgings.toSorted(byPosition);
  const position = spots.findIndex((spot) => spot.guests.some((guest) => guest.userId === userId));
  const spot = spots[position];
  return spot === undefined ? null : { name: spot.name, type: spot.type, position };
}

function carOf(row: CrewGigRow, userId: UserId): string | null {
  const links = row.tour !== null && !row.ownTravel ? row.tour.cars : row.cars;
  const carIds = new Set(links.map((link) => link.carId));
  const seat = row.passengers.find(
    (passenger) => passenger.userId === userId && carIds.has(passenger.carId),
  );
  return seat?.car?.name ?? null;
}

export function toCrewGigSummary(row: CrewGigRow, userId: UserId): CrewGigSummary {
  return crewGigSummarySchema.parse({
    id: row.id,
    title: row.title,
    date: dayText(row.date),
    status: row.status,
    venue: row.venue ? { name: row.venue.name, city: row.venue.city } : null,
    tour: row.tour ? { id: row.tour.id, name: row.tour.name } : null,
    departure: startOf(row, "departure"),
    getIn: startOf(row, "getin"),
    showTime: startOf(row, "show"),
    sleepsAt: sleepsAt(row, userId),
    accommodationNotNeeded: row.accommodationNotNeeded,
    car: carOf(row, userId),
    settled: isSettled(row, row.tour),
    answer: row.crewAnswers[0]?.answer ?? null,
  });
}

function forCrew(gig: GigDetail) {
  const noDriveHome = { returnKm: null, returnMin: null };
  return {
    ...gig,
    travel: gig.tourLeg?.returnsHome === true ? gig.travel : { ...gig.travel, ...noDriveHome },
    coming: comingIds(gig.rsvps, gig.tech.soundEngineers),
  };
}

export function toDaySheetGig(gig: GigDetail): DaySheetGig {
  return daySheetGigSchema.parse({
    ...forCrew(gig),
    lineup: gig.lineup.map((act) => ({ ...act, fee: null })),
    hospitality: { ...gig.hospitality, buyout: null },
  });
}

export function toCrewGig(gig: GigDetail, settings: Settings): CrewGig {
  const { people, cost, support } = gigFigures(gig, settings);
  return crewGigSchema.parse({
    ...forCrew(gig),
    figures: { people, travel: cost, roundTrip: gig.tourLeg === null, support },
    answers: gig.rsvps,
  });
}
