import type { GigTasks } from "#lib/checklist/checklist.types.js";
import type { RsvpAnswer } from "#lib/enums.js";
import type { Models, Scalars } from "#lib/server/db.js";

import type { GigFigures } from "../gig";
import type { SupportActInput, TimetableEntryInput } from "../gig.schema";
import { gigSummarySchema } from "../gig.types";
import type { GigSummary } from "../gig.types";

type GigSummaryRow = Pick<
  Scalars<Models.Gig>,
  "id" | "title" | "date" | "status" | "invoiceStatus" | "type"
> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
  tour: Pick<Scalars<Models.Tour>, "id" | "name"> | null;
  timetable: Pick<Scalars<Models.TimetableEntry>, "kind" | "start">[];
  setlist: unknown[];
};

const startOf = (row: GigSummaryRow, kind: string) =>
  row.timetable.find((entry) => entry.kind === kind)?.start ?? "";

export function toGigSummary(
  row: GigSummaryRow,
  { tripKm, net }: Pick<GigFigures, "tripKm" | "net">,
  myRsvp: RsvpAnswer | null,
  tasks: GigTasks | null = null,
): GigSummary {
  return gigSummarySchema.parse({
    id: row.id,
    title: row.title,
    date: row.date,
    status: row.status,
    invoiceStatus: row.invoiceStatus,
    type: row.type,
    venue: row.venue ? { name: row.venue.name, city: row.venue.city } : null,
    tour: row.tour ? { id: row.tour.id, name: row.tour.name } : null,
    departure: startOf(row, "departure"),
    getIn: startOf(row, "getin"),
    showTime: startOf(row, "show"),
    hasSetlist: row.setlist.length > 0,
    tripKm,
    net,
    tasks,
    myRsvp,
  });
}

export function toTimetableRows(entries: TimetableEntryInput[]) {
  return entries.map((entry) => ({ ...entry, fixed: entry.fixed ? 1 : 0 }));
}

export function toSupportActRows(acts: SupportActInput[]) {
  return acts.map((act) => ({ ...act, sharesBackline: act.sharesBackline ? 1 : 0 }));
}
