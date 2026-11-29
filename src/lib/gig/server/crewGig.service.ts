import type { GigId, TourId, UserId } from "#lib/ids.js";
import { comingIds } from "#lib/rsvp/roster.js";
import type { Reader } from "#lib/server/db.js";

import { crewGigSchema } from "../crewGig.types";
import type { CrewGig, CrewGigSummary } from "../crewGig.types";
import { byDateAndTitle } from "../gig";
import { toCrewGigSummary } from "./crewGig.mapper";
import { getGig } from "./gig.service";

export async function isSoundEngineerOf(
  db: Reader,
  gigId: GigId,
  userId: UserId,
): Promise<boolean> {
  const gig = await db.orm.Gig.where({ id: gigId, soundEngineerId: userId })
    .where((row) => row.status.neq("requested"))
    .select("id")
    .first();
  return gig !== null;
}

export async function mixesOnTour(db: Reader, tourId: TourId, userId: UserId): Promise<boolean> {
  const gig = await db.orm.Gig.where({ tourId, soundEngineerId: userId })
    .where((row) => row.status.neq("requested"))
    .select("id")
    .first();
  return gig !== null;
}

export async function listCrewGigs(db: Reader, userId: UserId): Promise<CrewGigSummary[]> {
  const rows = await db.orm.Gig.where({ soundEngineerId: userId })
    .where((row) => row.status.neq("requested"))
    .select("id", "title", "date", "status", "accommodationNotNeeded", "ownTravel")
    .include("venue", (venue) => venue.select("name", "city"))
    .include("tour", (tour) =>
      tour.select("id", "name").include("cars", (link) => link.select("carId")),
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
    .all();
  return rows.map((row) => toCrewGigSummary(row, userId)).toSorted(byDateAndTitle);
}

export async function getCrewGig(db: Reader, id: GigId): Promise<CrewGig | undefined> {
  const gig = await getGig(db, id);
  return gig === undefined
    ? undefined
    : crewGigSchema.parse({
        ...gig,
        lineup: gig.lineup.map((act) => ({ ...act, fee: null })),
        hospitality: { ...gig.hospitality, buyout: null },
        coming: comingIds(gig.rsvps, gig.tech.soundEngineer),
      });
}
