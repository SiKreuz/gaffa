import type { GigStatus, RsvpAnswer } from "#lib/enums.js";
import type { UserId } from "#lib/ids.js";
import type { MemberAnswer } from "#lib/rsvp/rsvp.schema.js";

import type { GigRsvp } from "./gig.types";

type AnswerableGig = {
  date: string;
  openUntil?: string | null;
  status: GigStatus;
  myRsvp: RsvpAnswer | null;
};

export type RsvpMarker = RsvpAnswer | "open";

export function rsvpMarker(gig: AnswerableGig, today: string): RsvpMarker | null {
  if (gig.status === "cancelled" || gig.status === "declined") {
    return null;
  }
  if (gig.myRsvp !== null) {
    return gig.myRsvp;
  }
  return (gig.openUntil ?? gig.date) >= today ? "open" : null;
}

type AnswerChange = { userId: UserId; answer: MemberAnswer; answeredBy?: string | null };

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

export function everyoneIn({ yes, total }: { yes: number; total: number }): boolean {
  return total > 0 && yes >= total;
}
