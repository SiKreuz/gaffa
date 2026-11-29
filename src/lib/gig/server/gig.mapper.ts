import type { GigTasks } from "#lib/checklist/checklist.types.js";
import type { RsvpAnswer } from "#lib/enums.js";
import type { UserId } from "#lib/ids.js";
import { answerOf } from "#lib/rsvp/roster.js";
import type { Models, Scalars } from "#lib/server/db.js";
import { byPosition } from "#lib/sort.js";

import type { GigFigures } from "../gig";
import type { SupportActInput } from "../gig.schema";
import { gigChoiceSchema, gigSummarySchema } from "../gig.types";
import type { GigChoice, GigRsvp, GigSummary } from "../gig.types";
import { yesCount } from "../rsvp";
import { isSettled } from "../status";

type GigSummaryRow = Pick<
  Scalars<Models.Gig>,
  | "id"
  | "title"
  | "date"
  | "openUntil"
  | "status"
  | "answerBy"
  | "requestedAt"
  | "followUpOn"
  | "settledAt"
  | "type"
> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
  tour: Pick<Scalars<Models.Tour>, "id" | "name" | "settledAt"> | null;
  timetable: Pick<Scalars<Models.TimetableEntry>, "position" | "kind" | "start">[];
  setlist: Pick<Scalars<Models.SetlistEntry>, "songId">[];
};

export const startOf = (row: Pick<GigSummaryRow, "timetable">, kind: string) =>
  row.timetable.toSorted(byPosition).find((entry) => entry.kind === kind && entry.start !== "")
    ?.start ?? "";

type SummaryAnswers = { myRsvp: RsvpAnswer | null; yes: number; members: number };

export function summaryAnswers(
  rsvps: readonly GigRsvp[],
  userId: UserId,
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
    openUntil: row.openUntil,
    status: row.status,
    answerBy: row.answerBy,
    requestedAt: row.requestedAt,
    followUpOn: row.followUpOn,
    settled: isSettled(row, row.tour),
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

export type GigChoiceRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date"> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
};

export function toGigChoice(row: GigChoiceRow): GigChoice {
  return gigChoiceSchema.parse({
    id: row.id,
    title: row.title,
    date: row.date,
    venue: row.venue ? { name: row.venue.name, city: row.venue.city } : null,
  });
}

export function toSupportActRow(act: SupportActInput) {
  return {
    stageTime: act.stageTime,
    sharesBackline: act.sharesBackline,
    fee: act.fee,
    actId: act.actId,
  };
}
