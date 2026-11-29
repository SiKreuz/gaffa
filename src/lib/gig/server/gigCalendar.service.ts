import type { UserId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";

import type { GigCalendarEvent } from "../gig.types";
import { toGigCalendarEvent } from "./gigCalendar.mapper";
import type { CalendarGigRow } from "./gigCalendar.mapper";

const byDate = (a: GigCalendarEvent, b: GigCalendarEvent) => a.date.localeCompare(b.date);

export async function listCalendarGigs(db: Reader, userId: UserId): Promise<GigCalendarEvent[]> {
  const rsvps = await db.orm.GigRsvp.where({ userId, answer: "yes" })
    .select("gigId")
    .include("gig", (gig) =>
      gig
        .select("id", "title", "date", "status")
        .include("venue", (venue) => venue.select("name", "address", "postalCode", "city"))
        .include("tour", (tour) =>
          tour.select("name").include("gigs", (stop) => stop.select("id", "date", "status")),
        )
        .include("timetable", (entry) => entry.select("position", "kind", "start", "end", "label"))
        .include("rsvps", (rsvp) => rsvp.select("userId", "answer")),
    )
    .all();
  return rsvps.flatMap(({ gig }) => (gig ? [toGigCalendarEvent(gig)] : [])).toSorted(byDate);
}

export async function listCrewCalendarGigs(
  db: Reader,
  userId: UserId,
): Promise<GigCalendarEvent[]> {
  const gigs: CalendarGigRow[] = await db.orm.Gig.where({ soundEngineerId: userId })
    .where((row) => row.status.neq("requested"))
    .select("id", "title", "date", "status")
    .include("venue", (venue) => venue.select("name", "address", "postalCode", "city"))
    .include("tour", (tour) =>
      tour.select("name").include("gigs", (stop) => stop.select("id", "date", "status")),
    )
    .include("timetable", (entry) => entry.select("position", "kind", "start", "end", "label"))
    .include("rsvps", (rsvp) => rsvp.select("userId", "answer"))
    .all();
  return gigs.map((gig) => toGigCalendarEvent(gig)).toSorted(byDate);
}
