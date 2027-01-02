import type { GigId, TourId, UserId } from "#lib/ids.js";
import { comingIds } from "#lib/rsvp/roster.js";
import type { Db, Reader } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import { crewGigSchema, daySheetGigSchema } from "../crewGig.types";
import type { CrewGig, CrewGigSummary, DaySheetGig } from "../crewGig.types";
import { byDateAndTitle, gigFigures } from "../gig";
import type { GigDetail } from "../gig.types";
import { toCrewGigSummary } from "./crewGig.mapper";
import { getGig } from "./gig.service";
import { mixedGigs } from "./mixedGigs";

export async function isSoundEngineerOf(
  db: Reader,
  gigId: GigId,
  userId: UserId,
): Promise<boolean> {
  const gig = await mixedGigs(db, userId).where({ id: gigId }).select("id").first();
  return gig !== null;
}

export async function mixesOnTour(db: Reader, tourId: TourId, userId: UserId): Promise<boolean> {
  const gig = await mixedGigs(db, userId).where({ tourId }).select("id").first();
  return gig !== null;
}

export async function listCrewGigs(db: Reader, userId: UserId): Promise<CrewGigSummary[]> {
  const rows = await mixedGigs(db, userId)
    .select("id", "title", "date", "status", "accommodationNotNeeded", "ownTravel", "settledAt")
    .include("venue", (venue) => venue.select("name", "city"))
    .include("tour", (tour) =>
      tour.select("id", "name", "settledAt").include("cars", (link) => link.select("carId")),
    )
    .include("cars", (link) => link.select("carId"))
    .include("passengers", (seat) =>
      seat.select("carId", "userId").include("car", (car) => car.select("name")),
    )
    .include("timetable", (entry) => entry.select("position", "kind", "start"))
    .include("lodgings", (lodging) =>
      lodging
        .select("position", "name", "type")
        .include("guests", (guest) => guest.select("userId")),
    )
    .include("crewAnswers", (given) => given.where({ userId }).select("answer"))
    .all();
  return rows.map((row) => toCrewGigSummary(row, userId)).toSorted(byDateAndTitle);
}

function withoutMoney(gig: GigDetail) {
  const noDriveHome = { returnKm: null, returnMin: null };
  return {
    ...gig,
    lineup: gig.lineup.map((act) => ({ ...act, fee: null })),
    hospitality: { ...gig.hospitality, buyout: null },
    travel: gig.tourLeg?.returnsHome === true ? gig.travel : { ...gig.travel, ...noDriveHome },
    coming: comingIds(gig.rsvps, gig.tech.soundEngineers),
  };
}

export async function getDaySheetGig(db: Reader, id: GigId): Promise<DaySheetGig | undefined> {
  const gig = await getGig(db, id);
  return gig && daySheetGigSchema.parse(withoutMoney(gig));
}

export async function getCrewGig(db: Db, id: GigId): Promise<CrewGig | undefined> {
  const gig = await getGig(db, id);
  if (gig === undefined) {
    return undefined;
  }
  const { people, cost, support } = gigFigures(gig, await getSettings(db));
  return crewGigSchema.parse({
    ...withoutMoney(gig),
    lineup: gig.lineup,
    hospitality: gig.hospitality,
    figures: { people, travel: cost, roundTrip: gig.tourLeg === null, support },
    answers: gig.rsvps,
  });
}
