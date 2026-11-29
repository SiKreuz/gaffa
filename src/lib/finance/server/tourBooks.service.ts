import { listTourGigs } from "#lib/gig/server/gig.service.js";
import { gigIdSchema } from "#lib/ids.js";
import type { GigId, TourId } from "#lib/ids.js";
import type { Db } from "#lib/server/db.js";
import { getSettings } from "#lib/settings/server/settings.service.js";

import { expectedFor } from "../finance";
import { tourBooksSchema } from "../finance.types";
import type { TourBooks } from "../finance.types";
import { listTourEntries } from "./ledgerList.service";

async function bookedOn(db: Db, gigIds: readonly GigId[]) {
  const rows = await db.orm.LedgerEntry.where((entry) => entry.gigId.in([...gigIds]))
    .select("gigId", "direction", "category", "amount")
    .all();
  return Map.groupBy(rows, (row) => gigIdSchema.parse(row.gigId));
}

export async function getTourBooks(db: Db, tourId: TourId): Promise<TourBooks> {
  const [gigs, entries, settings] = await Promise.all([
    listTourGigs(db, tourId),
    listTourEntries(db, tourId),
    getSettings(db),
  ]);
  const booked = await bookedOn(
    db,
    gigs.map((gig) => gig.id),
  );
  const counted = gigs.filter((gig) => gig.basics.status === "confirmed" || booked.has(gig.id));
  return tourBooksSchema.parse({
    gigs: counted.map((gig) => ({
      id: gig.id,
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
  });
}
