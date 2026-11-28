import { dealProfiles } from "#lib/deal/deal.js";
import type { DealType, DisplayStatus, GigStatus, InvoiceStatus } from "#lib/enums.js";
import { addDays, daysUntil } from "#lib/format.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

export type StatusOfGig = {
  status: GigStatus;
  date: string;
  invoiceStatus?: InvoiceStatus;
  dealType?: DealType;
};

function settled({ dealType, invoiceStatus }: StatusOfGig): boolean {
  if (dealType === undefined) {
    return false;
  }
  return dealProfiles[dealType].payment === "none" || invoiceStatus === "paid";
}

export function displayStatus(gig: StatusOfGig, today: string): DisplayStatus {
  if (gig.status !== "confirmed" || gig.date >= today) {
    return gig.status;
  }
  return settled(gig) ? "settled" : "played";
}

const transitions: Record<GigStatus, readonly GigStatus[]> = {
  requested: ["pending", "declined"],
  pending: ["confirmed", "declined"],
  confirmed: ["cancelled"],
  declined: ["pending", "requested"],
  cancelled: ["confirmed"],
};

const reopened: Partial<Record<GigStatus, GigStatus>> = {
  declined: "pending",
  cancelled: "confirmed",
};

export type RequestState =
  | { kind: "open"; answerBy: string; daysLeft: number }
  | { kind: "overdue"; answerBy: string }
  | { kind: "undecided" };

type RequestOfGig = { status: GigStatus; date: string; answerBy: string | null };

export function requestState(gig: RequestOfGig, today: string): RequestState | null {
  if (gig.status !== "pending") {
    return null;
  }
  if (gig.date < today) {
    return { kind: "undecided" };
  }
  if (gig.answerBy === null) {
    return null;
  }
  if (gig.answerBy < today) {
    return { kind: "overdue", answerBy: gig.answerBy };
  }
  return { kind: "open", answerBy: gig.answerBy, daysLeft: daysUntil(gig.answerBy, today) };
}

export type Dated = { date: string; openUntil?: string | null };

export function lastDay({ date, openUntil }: Dated): string {
  return openUntil ?? date;
}

const staleAfterDays = 28;

export type FollowUpState =
  | { kind: "due"; days: number }
  | { kind: "later"; on: string }
  | { kind: "stale"; weeks: number };

type FollowUpOfGig = Dated & {
  status: GigStatus;
  requestedAt: string | null;
  followUpOn: string | null;
};

export function followUpState(gig: FollowUpOfGig, today: string): FollowUpState | null {
  if (gig.status !== "requested" || lastDay(gig) < today) {
    return null;
  }
  if (gig.followUpOn !== null && gig.followUpOn > today) {
    return { kind: "later", on: gig.followUpOn };
  }
  const waited = gig.requestedAt === null ? 0 : daysUntil(today, gig.requestedAt);
  if (waited >= staleAfterDays) {
    return { kind: "stale", weeks: Math.floor(waited / 7) };
  }
  if (gig.followUpOn === null) {
    return null;
  }
  return { kind: "due", days: daysUntil(today, gig.followUpOn) };
}

type AnswerByShift = { current: string; today: string; gigDate: string };

export function shiftAnswerBy({ current, today, gigDate }: AnswerByShift, days: number): string {
  const from = current === "" || current < today ? today : current;
  const moved = addDays(from, days);
  return gigDate !== "" && moved > gigDate ? gigDate : moved;
}

const followUpDays = 7;

export function nextFollowUp(shift: AnswerByShift): string | null {
  const followUpOn = shiftAnswerBy(shift, followUpDays);
  return followUpOn > shift.today ? followUpOn : null;
}

export function canChange(from: GigStatus, to: GigStatus): boolean {
  return transitions[from].includes(to);
}

type RequestOfStatus = { status: GigStatus; requestedAt: string | null };

type ReopenOfGig = RequestOfStatus & { venueAcceptedAt: Date | null };

export function reopenedStatus({
  status,
  requestedAt,
  venueAcceptedAt,
}: ReopenOfGig): GigStatus | undefined {
  if (status === "declined" && requestedAt !== null && venueAcceptedAt === null) {
    return "requested";
  }
  return reopened[status];
}

export function canCloseRequest({ status, requestedAt }: RequestOfStatus): boolean {
  return requestedAt !== null && (status === "requested" || status === "pending");
}

export function isClosed(status: GigStatus): boolean {
  return reopened[status] !== undefined;
}

export function canCancel(gig: Pick<StatusOfGig, "status" | "date">, today: string): boolean {
  return gig.status === "confirmed" && gig.date >= today;
}

export type Suggestion =
  | { kind: "allIn" }
  | { kind: "out"; names: string[] }
  | { kind: "waiting"; names: string[] };

export function suggestion(members: readonly Member[], rsvps: readonly MemberRsvp[]): Suggestion {
  const roster = rsvpRoster(members, rsvps);
  const namesWith = (answer: "no" | null) =>
    roster.filter((member) => member.answer === answer).map((member) => member.name);
  const out = namesWith("no");
  if (out.length > 0) {
    return { kind: "out", names: out };
  }
  const open = namesWith(null);
  return open.length > 0 ? { kind: "waiting", names: open } : { kind: "allIn" };
}
