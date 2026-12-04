import { dayText, timeText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { rehearsalSchema, rehearsalSeriesSummarySchema } from "../rehearsal.types";
import type { Rehearsal, RehearsalSeriesSummary } from "../rehearsal.types";

type RehearsalRow = Scalars<Models.Rehearsal> & {
  series: Pick<Scalars<Models.RehearsalSeries>, "id" | "weekday" | "until"> | null;
  rsvps: (Pick<Scalars<Models.RehearsalRsvp>, "userId" | "answer"> & {
    user: Pick<Scalars<Models.User>, "id"> | null;
  })[];
};

export function toRehearsal(row: RehearsalRow): Rehearsal {
  return rehearsalSchema.parse({
    id: row.id,
    date: dayText(row.date),
    endDate: dayText(row.endDate),
    start: timeText(row.start),
    end: timeText(row.end),
    place: row.place,
    notes: row.notes,
    cancelled: row.cancelledAt !== null,
    series:
      row.series === null
        ? null
        : { id: row.series.id, weekday: row.series.weekday, until: dayText(row.series.until) },
    detached: row.detached,
    rsvps: row.rsvps
      .filter((rsvp) => rsvp.user !== null)
      .map((rsvp) => ({ userId: rsvp.userId, answer: rsvp.answer })),
  });
}

type SeriesSummaryRow = Pick<
  Scalars<Models.RehearsalSeries>,
  "id" | "weekday" | "start" | "end" | "place"
> & { autoYes: unknown[] };

export function toRehearsalSeriesSummary(row: SeriesSummaryRow): RehearsalSeriesSummary {
  return rehearsalSeriesSummarySchema.parse({
    id: row.id,
    weekday: row.weekday,
    start: timeText(row.start),
    end: timeText(row.end),
    place: row.place,
    autoYes: row.autoYes.length > 0,
  });
}
