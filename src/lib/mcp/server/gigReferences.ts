import { actName } from "#lib/act/server/act.service.js";
import { festivalSpan } from "#lib/festival/server/festival.service.js";
import type { ActId, FestivalId, TourId, VenueId } from "#lib/ids.js";
import type { Reader } from "#lib/server/db.js";
import { tourChoices } from "#lib/tour/server/tour.service.js";
import { venueName } from "#lib/venue/server/venue.service.js";

export type References = {
  venueId?: VenueId | null;
  tourId?: TourId | null;
  headlinerId?: ActId | null;
  festivalId?: FestivalId | null;
};

const finders = {
  venueId: "find_venues",
  tourId: "find_tours",
  headlinerId: "find_acts",
  festivalId: "find_festivals",
} as const;

async function exists(db: Reader, field: keyof References, refs: References): Promise<boolean> {
  const { venueId, tourId, headlinerId, festivalId } = refs;
  if (field === "venueId") {
    return !venueId || (await venueName(db, venueId)) !== undefined;
  }
  if (field === "tourId") {
    return !tourId || (await tourChoices(db, [tourId])).length > 0;
  }
  if (field === "headlinerId") {
    return !headlinerId || (await actName(db, headlinerId)) !== undefined;
  }
  return !festivalId || (await festivalSpan(db, festivalId)) !== undefined;
}

export async function unknownReference(db: Reader, refs: References): Promise<string | undefined> {
  const fields = ["venueId", "tourId", "headlinerId", "festivalId"] as const;
  const found = await Promise.all(fields.map((field) => exists(db, field, refs)));
  const missing = fields.find((_field, index) => found[index] === false);
  return missing === undefined ? undefined : `${missing} not found; use ${finders[missing]}.`;
}

export async function defaultTitle(db: Reader, refs: References): Promise<string | undefined> {
  if (refs.headlinerId) {
    const name = await actName(db, refs.headlinerId);
    return name === undefined ? undefined : `Support ${name}`;
  }
  return refs.festivalId ? (await festivalSpan(db, refs.festivalId))?.name : undefined;
}
