import type { ContactSummary } from "#lib/contact/contact.types.js";
import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { festivalDetailSchema, festivalSchema, festivalSummarySchema } from "../festival.types";
import type { Festival, FestivalDetail, FestivalSummary } from "../festival.types";

type FestivalRow = Scalars<Models.Festival>;
type VenueRef = { id: string; name: string; city: string } | null;
type FestivalGigRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date" | "status">;

function toFestival(row: FestivalRow): Festival {
  return festivalSchema.parse({
    id: row.id,
    name: row.name,
    startDate: dayText(row.startDate),
    endDate: dayText(row.endDate),
    venueId: row.venueId,
    link: row.link,
    notes: row.notes,
  });
}

export function toFestivalSummary(
  row: Pick<FestivalRow, "id" | "name" | "startDate" | "endDate"> & { venue: VenueRef },
): FestivalSummary {
  return festivalSummarySchema.parse({
    id: row.id,
    name: row.name,
    startDate: dayText(row.startDate),
    endDate: dayText(row.endDate),
    city: row.venue?.city ?? "",
  });
}

export function toFestivalDetail(
  row: FestivalRow & { venue: VenueRef },
  relations: { contacts: ContactSummary[]; gigs: FestivalGigRow[] },
): FestivalDetail {
  return festivalDetailSchema.parse({
    ...toFestival(row),
    venue: row.venue && { id: row.venue.id, name: row.venue.name, city: row.venue.city },
    contacts: relations.contacts,
    gigs: relations.gigs
      .toSorted((a, b) => Temporal.PlainDate.compare(a.date, b.date))
      .map((gig) => ({ ...gig, date: dayText(gig.date) })),
  });
}
