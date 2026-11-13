import type { GigStatus, RsvpAnswer } from "#lib/enums.js";
import type { Member } from "#lib/user/user.types.js";

import type { GigRsvp } from "./gig.types";
import type { MemberAnswer } from "./rsvp.schema";

export type RosterEntry = Member & { answer: RsvpAnswer | null; answeredBy: string | null };

type MemberRsvp = Pick<GigRsvp, "userId" | "answer"> & Partial<Pick<GigRsvp, "answeredBy">>;

export function rsvpRoster(
  members: readonly Member[],
  rsvps: readonly MemberRsvp[],
): RosterEntry[] {
  const answers = new Map(rsvps.map((rsvp) => [rsvp.userId, rsvp]));
  return members.map((member) => {
    const rsvp = answers.get(member.id);
    return { ...member, answer: rsvp?.answer ?? null, answeredBy: rsvp?.answeredBy ?? null };
  });
}

export type RosterGroup = { answer: RsvpAnswer | null; names: string[] };

export const rosterIcon = { yes: "✅", no: "❌", open: "❔" } as const;

const groupOrder = ["yes", "no", null] as const;

export function rosterGroups(
  members: readonly Member[],
  rsvps: readonly MemberRsvp[],
): RosterGroup[] {
  const roster = rsvpRoster(members, rsvps);
  return groupOrder
    .map((answer) => ({
      answer,
      names: roster.filter((entry) => entry.answer === answer).map((entry) => entry.name),
    }))
    .filter(({ names }) => names.length > 0);
}

type AnswerableGig = { date: string; status: GigStatus; myRsvp: RsvpAnswer | null };

export type RsvpMarker = RsvpAnswer | "open";

export function rsvpMarker(gig: AnswerableGig, today: string): RsvpMarker | null {
  if (gig.status === "cancelled") {
    return null;
  }
  if (gig.myRsvp !== null) {
    return gig.myRsvp;
  }
  return gig.date >= today ? "open" : null;
}

export function answerOf(rsvps: readonly GigRsvp[], userId: string): RsvpAnswer | null {
  return rsvps.find((rsvp) => rsvp.userId === userId)?.answer ?? null;
}

type AnswerChange = { userId: string; answer: MemberAnswer; answeredBy?: string | null };

export function withAnswer(
  rsvps: readonly GigRsvp[],
  { userId, answer, answeredBy = null }: AnswerChange,
): GigRsvp[] {
  const others = rsvps.filter((rsvp) => rsvp.userId !== userId);
  return answer === "open" ? others : [...others, { userId, answer, answeredBy }];
}

export function yesCount(rsvps: readonly GigRsvp[]): number {
  return rsvps.filter((rsvp) => rsvp.answer === "yes").length;
}
