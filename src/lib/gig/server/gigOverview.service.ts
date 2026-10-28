import type { Reader } from "#lib/server/db.js";
import { compareText } from "#lib/sort.js";
import type { TravelSettings } from "#lib/travel/travel.js";

import { gigFigures } from "../gig";
import type { GigSummary } from "../gig.types";
import { toGigSummary } from "./gig.mapper";
import { withDetail } from "./gig.service";
import { toGigDetail } from "./gigDetail.mapper";

export async function listGigs(db: Reader, settings: TravelSettings): Promise<GigSummary[]> {
  const gigs = await withDetail(db)
    .include("setlist", (entry) => entry.select("id"))
    .all();
  return gigs
    .map((gig) => toGigSummary(gig, gigFigures(toGigDetail(gig), settings)))
    .toSorted((a, b) => a.date.localeCompare(b.date) || compareText(a.title, b.title));
}
