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
  requested: ["pending", "confirmed", "declined"],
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

type AnswerByShift = { current: string; today: string; gigDate: string };

export function shiftAnswerBy({ current, today, gigDate }: AnswerByShift, days: number): string {
  const from = current === "" || current < today ? today : current;
  const moved = addDays(from, days);
  return gigDate !== "" && moved > gigDate ? gigDate : moved;
}

export function canChange(from: GigStatus, to: GigStatus): boolean {
  return transitions[from].includes(to);
}

export function reopenedStatus(status: GigStatus): GigStatus | undefined {
  return reopened[status];
}

export function isClosed(status: GigStatus): boolean {
  return reopenedStatus(status) !== undefined;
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
