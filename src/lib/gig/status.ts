import type { DisplayStatus, GigStatus, InvoiceStatus } from "#lib/enums.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

export type StatusOfGig = { status: GigStatus; date: string; invoiceStatus: InvoiceStatus };

export function displayStatus(gig: StatusOfGig, today: string): DisplayStatus {
  if (gig.status !== "confirmed" || gig.date >= today) {
    return gig.status;
  }
  return gig.invoiceStatus === "paid" ? "settled" : "played";
}

const transitions: Record<GigStatus, readonly GigStatus[]> = {
  pending: ["confirmed", "declined"],
  confirmed: ["cancelled"],
  declined: ["pending"],
  cancelled: ["confirmed"],
};

const reopened: Partial<Record<GigStatus, GigStatus>> = {
  declined: "pending",
  cancelled: "confirmed",
};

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
