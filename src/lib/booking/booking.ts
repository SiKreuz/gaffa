import { belongsTo } from "#lib/contact/contact.js";
import type { ContactOwner, ContactSummary, GigContact } from "#lib/contact/contact.types.js";
import type { GigStatus, RequestTarget } from "#lib/enums.js";
import type { GigRequest } from "#lib/gig/gig.types.js";
import { lastDay, shiftAnswerBy } from "#lib/gig/status.js";
import type { Dated } from "#lib/gig/status.js";
import type { ActId, FestivalId, GigId, VenueId } from "#lib/ids.js";
import { withCreated } from "#lib/quickCreate.js";
import { rsvpRoster } from "#lib/rsvp/roster.js";
import type { MemberRsvp } from "#lib/rsvp/roster.js";
import type { Member } from "#lib/user/user.types.js";

import type { RequestDate } from "./booking.schema";
import type { Availability, BookingOption } from "./booking.types";

type Picked<Id extends string> = { id: Id; name: string };

export function pickedName<Id extends string>(
  known: readonly Picked<Id>[],
  created: readonly Picked<Id>[],
  picked: Id | null,
): string | undefined {
  return withCreated(known, created).find(({ id }) => id === picked)?.name;
}

type PickedCounterparts = {
  venueId: VenueId | null;
  actId: ActId | null;
  festivalId: FestivalId | null;
};

export function askedOwner(
  to: RequestTarget,
  { venueId, actId, festivalId }: PickedCounterparts,
): ContactOwner | null {
  if (to === "act") {
    return actId === null ? null : { kind: "act", id: actId };
  }
  if (to === "festival") {
    return festivalId === null ? null : { kind: "festival", id: festivalId };
  }
  return venueId === null ? null : { kind: "venue", id: venueId };
}

export function contactLabel(
  { name, roles }: Pick<ContactSummary, "name" | "roles">,
  roleName: (role: ContactSummary["roles"][number]) => string,
): string {
  return [name, ...roles.map((role) => roleName(role))].join(" · ");
}

export function contactsOf<Owned extends Pick<ContactSummary, "owners">>(
  contacts: Owned[],
  owner: ContactOwner | null,
): Owned[] {
  return owner === null ? [] : contacts.filter((contact) => belongsTo(contact, owner));
}

const maxTitleLength = 200;

type Named = { name: string };
type TitleOf = { title: string; act: Named | null; venue: Named | null };

export function requestTitle({ title, act, venue }: TitleOf): string {
  if (title !== "") {
    return title;
  }
  return act ? `Support ${act.name}`.slice(0, maxTitleLength) : (venue?.name ?? "");
}

export type Counterpart = { kind: RequestTarget; name: string };

type Asked = Pick<BookingOption, "to" | "act" | "venue" | "title"> & {
  festival?: { name: string } | null;
};

export function counterpart({ to, act, venue, festival = null, title }: Asked): Counterpart {
  const asked = { act, venue, festival }[to];
  return { kind: to, name: asked?.name ?? title };
}

export const followUpWeeks = [1, 2, 4] as const;
export const defaultFollowUpWeeks = 2;

type FollowUpIn = { today: string; until: string; weeks: number };

export function followUpInWeeks({ today, until, weeks }: FollowUpIn): string {
  return shiftAnswerBy({ current: today, today, gigDate: until }, weeks * 7);
}

type RequestStartOf = { today: string; date: string; weeks: number };

export function requestStart({ today, date, weeks }: RequestStartOf) {
  return { requestedAt: today, followUpOn: followUpInWeeks({ today, until: date, weeks }) };
}

export function newDateRow(): RequestDate {
  return { date: "", venueId: null };
}

export function filledDates(rows: readonly RequestDate[]): RequestDate[] {
  return rows.filter((row) => row.date !== "");
}

export function bookerOf<Contact extends Pick<ContactSummary, "roles">>(
  contacts: readonly Contact[],
): Contact | undefined {
  return contacts.find((contact) => contact.roles.includes("booker"));
}

export function requestContact(contacts: readonly GigContact[]): GigContact | null {
  return contacts.find((link) => link.roles.includes("booker")) ?? null;
}

type FollowUpOfGig = Dated & { status: GigStatus };

export function canFollowUp(gig: FollowUpOfGig, today: string): boolean {
  return gig.status === "requested" && lastDay(gig) >= today;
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

type VenueYesGig = Dated & { status: GigStatus };

export function venueMaySayYes(gig: VenueYesGig, today: string): boolean {
  return gig.status === "requested" && lastDay(gig) >= today;
}

export const venueYesNexts = ["confirm", "offer"] as const;
export type VenueYesNext = (typeof venueYesNexts)[number];

export function withdrawnByDefault(
  next: string,
  options: readonly Pick<BookingOption, "id">[],
): GigId[] {
  return next === "confirm" ? options.map(({ id }) => id) : [];
}

type VenueYesAvailability = Pick<Availability, "total" | "open" | "out">;

export function venueYesDefault({ total, open, out }: VenueYesAvailability): VenueYesNext {
  return total > 0 && open.length === 0 && out.length === 0 ? "confirm" : "offer";
}
