import type { GigContact } from "#lib/contact/contact.types.js";
import type { GigStatus } from "#lib/enums.js";
import type { GigRequest } from "#lib/gig/gig.types.js";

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
