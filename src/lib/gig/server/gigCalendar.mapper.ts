import { gigIdSchema } from "#lib/ids.js";
import { dayText, timeText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition } from "#lib/sort.js";
import { orderStops } from "#lib/tour/tour.js";

import { inTimetableOrder } from "../daysheet";
import { gigCalendarEventSchema } from "../gig.types";
import type { GigCalendarEvent } from "../gig.types";

type GigScalars = Scalars<Models.Gig>;

export type CalendarGigRow = Pick<GigScalars, "id" | "title" | "date" | "status"> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "address" | "postalCode" | "city"> | null;
  tour:
    | (Pick<Scalars<Models.Tour>, "name"> & { gigs: Pick<GigScalars, "id" | "date" | "status">[] })
    | null;
  timetable: Pick<
    Scalars<Models.TimetableEntry>,
    "position" | "kind" | "start" | "end" | "label"
  >[];
  rsvps: Pick<Scalars<Models.GigRsvp>, "userId" | "answer">[];
};

function toCalendarTour(row: CalendarGigRow) {
  if (!row.tour) {
    return null;
  }
  const gigs = row.tour.gigs.map((stop) => ({
    ...stop,
    id: gigIdSchema.parse(stop.id),
    date: dayText(stop.date),
  }));
  const stops = orderStops(gigs);
  const position = stops.findIndex((stop) => stop.id === row.id) + 1;
  return position === 0 ? null : { name: row.tour.name, position, count: stops.length };
}

export function toGigCalendarEvent(row: CalendarGigRow): GigCalendarEvent {
  return gigCalendarEventSchema.parse({
    id: row.id,
    title: row.title,
    date: dayText(row.date),
    status: row.status,
    tour: toCalendarTour(row),
    venue: row.venue && {
      name: row.venue.name,
      address: row.venue.address,
      postalCode: row.venue.postalCode,
      city: row.venue.city,
    },
    timetable: inTimetableOrder(
      row.timetable.toSorted(byPosition).map((entry) => ({
        kind: entry.kind,
        start: timeText(entry.start),
        end: timeText(entry.end),
        label: entry.label,
      })),
    ),
    rsvps: row.rsvps.map((rsvp) => ({ userId: rsvp.userId, answer: rsvp.answer })),
  });
}
