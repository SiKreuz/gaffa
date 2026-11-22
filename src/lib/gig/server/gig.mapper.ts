import type { ActRef } from "#lib/act/act.types.js";
import type { GigTasks } from "#lib/checklist/checklist.types.js";
import type { RsvpAnswer } from "#lib/enums.js";
import { answerOf } from "#lib/rsvp/roster.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition, findByName } from "#lib/sort.js";

import type { GigFigures } from "../gig";
import type { SupportActInput, TimetableEntryInput } from "../gig.schema";
import { gigSummarySchema } from "../gig.types";
import type { GigRsvp, GigSummary } from "../gig.types";
import { yesCount } from "../rsvp";

type GigSummaryRow = Pick<
  Scalars<Models.Gig>,
  | "id"
  | "title"
  | "date"
  | "status"
  | "answerBy"
  | "requestedAt"
  | "followUpOn"
  | "invoiceStatus"
  | "dealType"
  | "type"
> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
  tour: Pick<Scalars<Models.Tour>, "id" | "name"> | null;
  timetable: Pick<Scalars<Models.TimetableEntry>, "position" | "kind" | "start">[];
  setlist: Pick<Scalars<Models.SetlistEntry>, "songId">[];
};

export const startOf = (row: Pick<GigSummaryRow, "timetable">, kind: string) =>
  row.timetable.toSorted(byPosition).find((entry) => entry.kind === kind && entry.start !== "")
    ?.start ?? "";

type SummaryAnswers = { myRsvp: RsvpAnswer | null; yes: number; members: number };

export function summaryAnswers(
  rsvps: readonly GigRsvp[],
  userId: string,
  members: number,
): SummaryAnswers {
  return { myRsvp: answerOf(rsvps, userId), yes: yesCount(rsvps), members };
}

export function toGigSummary(
  row: GigSummaryRow,
  { tripKm, net }: Pick<GigFigures, "tripKm" | "net">,
  { myRsvp, yes, members }: SummaryAnswers,
  tasks: GigTasks | null = null,
): GigSummary {
  return gigSummarySchema.parse({
    id: row.id,
    title: row.title,
    date: row.date,
    status: row.status,
    answerBy: row.answerBy,
    requestedAt: row.requestedAt,
    followUpOn: row.followUpOn,
    invoiceStatus: row.invoiceStatus,
    dealType: row.dealType,
    type: row.type,
    venue: row.venue ? { name: row.venue.name, city: row.venue.city } : null,
    tour: row.tour ? { id: row.tour.id, name: row.tour.name } : null,
    departure: startOf(row, "departure"),
    getIn: startOf(row, "getin"),
    showTime: startOf(row, "show"),
    hasSetlist: row.setlist.some((entry) => entry.songId !== null),
    tripKm,
    net,
    tasks,
    myRsvp,
    answers: { yes, total: members },
  });
}

export function toTimetableRows(entries: TimetableEntryInput[]) {
  return entries.map((entry) => ({ ...entry, fixed: entry.fixed ? 1 : 0 }));
}

export function toSupportActRows(acts: SupportActInput[], known: ActRef[]) {
  return acts.map((act) => ({
    ...act,
    sharesBackline: act.sharesBackline ? 1 : 0,
    actId: findByName(known, act.name)?.id ?? null,
  }));
}
