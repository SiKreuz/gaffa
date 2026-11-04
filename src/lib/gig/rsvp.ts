import type { GigStatus, RsvpAnswer } from "#lib/enums.js";
import type { Member } from "#lib/user/user.types.js";

import type { GigRsvp } from "./gig.types";

export type RosterEntry = Member & { answer: RsvpAnswer | null };

export function rsvpRoster(members: readonly Member[], rsvps: readonly GigRsvp[]): RosterEntry[] {
  const answers = new Map(rsvps.map((rsvp) => [rsvp.userId, rsvp.answer]));
  return members.map((member) => ({ ...member, answer: answers.get(member.id) ?? null }));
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

export function withAnswer(
  rsvps: readonly GigRsvp[],
  userId: string,
  answer: RsvpAnswer,
): GigRsvp[] {
  return [...rsvps.filter((rsvp) => rsvp.userId !== userId), { userId, answer }];
}

export function yesCount(rsvps: readonly GigRsvp[]): number {
  return rsvps.filter((rsvp) => rsvp.answer === "yes").length;
}
