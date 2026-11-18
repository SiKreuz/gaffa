import type { Reader } from "#lib/server/db.js";

import type { GigCalendarEvent } from "../gig.types";
import { toGigCalendarEvent } from "./gigCalendar.mapper";

export async function listCalendarGigs(db: Reader, userId: string): Promise<GigCalendarEvent[]> {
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
  return rsvps
    .flatMap(({ gig }) => (gig ? [toGigCalendarEvent(gig)] : []))
    .toSorted((a, b) => a.date.localeCompare(b.date));
}
