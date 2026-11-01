import type { Reader } from "#lib/server/db.js";

import type { GigCalendarEvent } from "../gig.types";
import { toGigCalendarEvent } from "./gigCalendar.mapper";

export async function listCalendarGigs(db: Reader): Promise<GigCalendarEvent[]> {
  const gigs = await db.orm.Gig.select("id", "title", "date", "status")
    .include("venue", (venue) => venue.select("name", "address", "city"))
    .include("tour", (tour) =>
      tour.select("name").include("gigs", (stop) => stop.select("id", "date")),
    )
    .include("timetable", (entry) => entry.select("position", "kind", "start", "end", "label"))
    .all();
  return gigs
    .map((gig) => toGigCalendarEvent(gig))
    .toSorted((a, b) => a.date.localeCompare(b.date));
}
