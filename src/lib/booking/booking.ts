import type { ContactSummary, GigContact } from "#lib/contact/contact.types.js";
import type { GigStatus } from "#lib/enums.js";
import type { GigRequest } from "#lib/gig/gig.types.js";
import { shiftAnswerBy } from "#lib/gig/status.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

import type { Availability, BookingOption } from "./booking.types";

export const followUpWeeks = [1, 2, 4] as const;
export const defaultFollowUpWeeks = 2;

type RequestStartOf = { today: string; date: string; weeks: number };

export function requestStart({ today, date, weeks }: RequestStartOf) {
  return {
    requestedAt: today,
    followUpOn: shiftAnswerBy({ current: today, today, gigDate: date }, weeks * 7),
  };
}

export function filledDates(dates: readonly string[]): string[] {
  return dates.filter((date) => date !== "");
}

export function bookerOf<Contact extends Pick<ContactSummary, "roles">>(
  contacts: readonly Contact[],
): Contact | undefined {
  return contacts.find((contact) => contact.roles.includes("booker"));
}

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

type VenueYesGig = { status: GigStatus; date: string };

export function venueMaySayYes({ status, date }: VenueYesGig, today: string): boolean {
  return status === "requested" && date >= today;
}

export const venueYesNexts = ["confirm", "offer"] as const;
export type VenueYesNext = (typeof venueYesNexts)[number];

export function withdrawnByDefault(
  next: string,
  options: readonly Pick<BookingOption, "id">[],
): string[] {
  return next === "confirm" ? options.map(({ id }) => id) : [];
}

type VenueYesAvailability = Pick<Availability, "total" | "open" | "out">;

export function venueYesDefault({ total, open, out }: VenueYesAvailability): VenueYesNext {
  return total > 0 && open.length === 0 && out.length === 0 ? "confirm" : "offer";
}
