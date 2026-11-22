import type { GigContact } from "#lib/contact/contact.types.js";
import type { GigStatus } from "#lib/enums.js";
import type { GigRequest } from "#lib/gig/gig.types.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

import type { Availability } from "./booking.types";

export function requestContact(contacts: readonly GigContact[]): GigContact | null {
  return contacts.find((link) => link.roles.includes("booker")) ?? null;
}

type FollowUpOfGig = { status: GigStatus; date: string };

export function canFollowUp({ status, date }: FollowUpOfGig, today: string): boolean {
  return status === "requested" && date >= today;
}

type RequestOfGig = { status: GigStatus; request: GigRequest | null };

export function showsRequest({ status, request }: RequestOfGig): boolean {
  if (request === null) {
    return false;
  }
  if (status === "requested") {
    return true;
  }
  return status === "declined" && request.outcome === "withdrawn" && request.venueToldAt === null;
}

export function availabilityOf(
  members: readonly Member[],
  rsvps: readonly MemberRsvp[],
): Availability {
  const roster = rsvpRoster(members, rsvps);
  const namesWith = (answer: "yes" | "no" | null) =>
    roster.filter((entry) => entry.answer === answer).map((entry) => entry.name);
  const open = namesWith(null);
  return {
    yes: namesWith("yes").length,
    answered: roster.length - open.length,
    total: roster.length,
    open,
    out: namesWith("no"),
  };
}
