import type { ContactSummary } from "#lib/contact/contact.types.js";
import { isSettled } from "#lib/gig/status.js";
import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { venueDetailSchema, venueSchema, venueSummarySchema } from "../venue.types";
import type { Venue, VenueDetail, VenueSummary } from "../venue.types";

type VenueRow = Scalars<Models.Venue>;
type VenueSummaryRow = Pick<VenueRow, "id" | "name" | "city" | "capacity">;
type VenueGigRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date" | "status" | "settledAt"> & {
  tour: Pick<Scalars<Models.Tour>, "settledAt"> | null;
};

export function toVenue(row: VenueRow): Venue {
  return venueSchema.parse({
    id: row.id,
    name: row.name,
    address: row.address,
    postalCode: row.postalCode,
    city: row.city,
    capacity: row.capacity,
    website: row.website,
    loadIn: row.loadIn,
    stage: row.stage,
    notes: row.notes,
    lat: row.lat,
    lon: row.lon,
  });
}

export function toVenueSummary(row: VenueSummaryRow): VenueSummary {
  return venueSummarySchema.parse({
    id: row.id,
    name: row.name,
    city: row.city,
    capacity: row.capacity,
  });
}

export function toVenueDetail(
  row: VenueRow,
  gigs: VenueGigRow[],
  contacts: ContactSummary[],
): VenueDetail {
  return venueDetailSchema.parse({
    ...toVenue(row),
    gigs: gigs.map((gig) => ({
      id: gig.id,
      title: gig.title,
      date: dayText(gig.date),
      status: gig.status,
      settled: isSettled(gig, gig.tour),
    })),
    contacts,
  });
}
