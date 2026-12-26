import { listTourGigs } from "#lib/gig/server/gig.service.js";
import { removedYesSayers } from "#lib/gig/server/rsvp.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId, TourId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";
import { listMembers } from "#lib/user/server/user.service.js";

import { expectedFor } from "../finance";
import { tourBooksSchema } from "../finance.types";
import type { TourBooks } from "../finance.types";
import { playedGig } from "../split";
import { listTourEntries } from "./ledgerList.service";
import { getSettlement } from "./settle.service";

async function bookedOn(db: Db, gigIds: readonly GigId[]) {
  const rows = await db.orm.LedgerEntry.where((entry) => entry.gigId.in([...gigIds]))
    .select("gigId", "direction", "category", "amount")
    .all();
  return Map.groupBy(rows, (row) => gigIdSchema.parse(row.gigId));
}

export async function getTourBooks(db: Db, tourId: TourId): Promise<TourBooks> {
  const { gigs, entries, settings, members, settlement } = await Promise.allKeyed({
    gigs: listTourGigs(db, tourId),
    entries: listTourEntries(db, tourId),
    settings: getSettings(db),
    members: listMembers(db),
    settlement: getSettlement(db, { tourId }),
  });
  const gigIds = gigs.map((gig) => gig.id);
  const [booked, removed] = await Promise.all([bookedOn(db, gigIds), removedYesSayers(db, gigIds)]);
  const counted = gigs.filter((gig) => gig.basics.status === "confirmed" || booked.has(gig.id));
  return tourBooksSchema.parse({
    gigs: counted.map((gig) => ({
      ...playedGig(gig, members, gig.basics.status === "confirmed", removed.get(gig.id) ?? []),
      title: gig.basics.title,
      date: gig.basics.date,
      confirmed: gig.basics.status === "confirmed",
      venue: gig.venue && { name: gig.venue.name, city: gig.venue.city },
      expected: expectedFor(gig, settings),
      booked: (booked.get(gig.id) ?? []).map(({ direction, category, amount }) => ({
        direction,
        category,
        amount,
      })),
    })),
    entries,
    settlement,
  });
}
