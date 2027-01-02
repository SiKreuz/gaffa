import type { GigId, TourId, UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

import type { CrewGigSummary, DaySheetGig } from "../crewGig.types";
import { byDateAndTitle } from "../gig";
import { toCrewGigSummary, toDaySheetGig } from "./crewGig.mapper";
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

export async function getDaySheetGig(db: Reader, id: GigId): Promise<DaySheetGig | undefined> {
  const gig = await getGig(db, id);
  return gig && toDaySheetGig(gig);
}
