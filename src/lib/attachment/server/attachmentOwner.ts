import { hasGig } from "#lib/gig/server/gig.service.js";
import { gigIdSchema, venueIdSchema } from "#lib/ids.js";
import type { GigId, VenueId } from "#lib/ids.js";
import type { Tx } from "#lib/server/db.js";
import { hasVenue } from "#lib/venue/server/venue.service.js";

import type { FileOwner } from "../attachment";

export function ownerOf(row: { gigId: string | null; venueId: string | null }): FileOwner {
  if (row.gigId !== null) {
    return { gigId: gigIdSchema.parse(row.gigId) };
  }
  if (row.venueId !== null) {
    return { venueId: venueIdSchema.parse(row.venueId) };
  }
  throw new Error("An attachment belongs to exactly one gig or venue");
}

export function ownerColumns(owner: FileOwner): { gigId: GigId | null; venueId: VenueId | null } {
  if ("gigId" in owner && "venueId" in owner) {
    throw new Error("An attachment belongs to exactly one gig or venue");
  }
  return "gigId" in owner
    ? { gigId: owner.gigId, venueId: null }
    : { gigId: null, venueId: owner.venueId };
}

export function ownerExists(tx: Tx, owner: FileOwner): Promise<boolean> {
  return "gigId" in owner ? hasGig(tx, owner.gigId) : hasVenue(tx, owner.venueId);
}
