import type { DisplayStatus, GigStatus, GigType } from "#lib/enums.js";
import type { FestivalSummary } from "#lib/festival/festival.types.js";
import { addDays, daysUntil } from "#lib/format.js";
import type { FestivalId } from "#lib/ids.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

export type StatusOfGig = { status: GigStatus; date: string; settled?: boolean };

type Stamped = { settledAt: object | null };

export function isSettled(gig: Stamped, tour: Stamped | null): boolean {
  return gig.settledAt !== null || (tour !== null && tour.settledAt !== null);
}

export function isOver(gig: Pick<StatusOfGig, "status" | "date">, today: string): boolean {
  return gig.status === "confirmed" && gig.date < today;
}

export function displayStatus(gig: StatusOfGig, today: string): DisplayStatus {
  if (!isOver(gig, today)) {
    return gig.status;
  }
  return gig.settled === true ? "settled" : "played";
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

type FollowUpBounds = { requestedAt: string | null; until: string };

export function keptFollowUp(
  followUpOn: string | null,
  { requestedAt, until }: FollowUpBounds,
): string | null {
  if (followUpOn === null) {
    return null;
  }
  const capped = followUpOn > until ? until : followUpOn;
  return requestedAt !== null && capped < requestedAt ? requestedAt : capped;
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

type ReopenOfGig = RequestOfStatus & { venueAcceptedAt: object | null };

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

type OpenableGig = { status: GigStatus; type: GigType; festivalId: FestivalId | null };

export function canLeaveDayOpen({ status, type, festivalId }: OpenableGig): boolean {
  return status === "requested" && type === "festival" && festivalId !== null;
}

type FestivalDays = Pick<FestivalSummary, "id" | "startDate" | "endDate">;
type Days = { date: string; openUntil: string | null };
type StoredDays = Days & Pick<OpenableGig, "status" | "festivalId">;
type PostedDays = Pick<OpenableGig, "type"> & { date: string; dayOpen?: boolean };

export function requestDays(
  before: StoredDays,
  { date, type, dayOpen }: PostedDays,
  festival: FestivalDays | null,
): Days {
  const festivalId = festival?.id ?? null;
  if (dayOpen === undefined) {
    const unchanged = before.date === date && before.festivalId === festivalId;
    return { date, openUntil: unchanged ? before.openUntil : null };
  }
  if (
    dayOpen &&
    festival !== null &&
    canLeaveDayOpen({ status: before.status, type, festivalId })
  ) {
    return { date: festival.startDate, openUntil: festival.endDate };
  }
  return { date, openUntil: null };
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
