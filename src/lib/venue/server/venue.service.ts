import { or } from "@prisma/orm-sqlite/orm-client";

import { removeFolder, venueFolder } from "#lib/attachment/server/attachmentStore.js";
import { toContactSummary } from "#lib/contact/server/contact.mapper.js";
import { venueIdSchema } from "#lib/ids.js";
import type { VenueId } from "#lib/ids.js";
import { newId, transaction } from "#lib/server/db.js";
import type { Db, Models, Reader, Scalars, Tx } from "#lib/server/db.js";
import { byName } from "#lib/sort.js";

import { locationQuery } from "../venue";
import type { VenueInput } from "../venue.schema";
import type { VenueDetail, VenueSummary } from "../venue.types";
import { toVenueDetail, toVenueSummary } from "./venue.mapper";

const homeRouteFields = ["fromHomeKm", "fromHomeMin", "toHomeKm", "toHomeMin"] as const;
const locationFields = [
  "id",
  "name",
  "address",
  "postalCode",
  "city",
  "lat",
  "lon",
  ...homeRouteFields,
] as const;

export type VenueLocation = Omit<
  Pick<Scalars<Models.Venue>, (typeof locationFields)[number]>,
  "id"
> & {
  id: VenueId;
};
export type HomeRoutes = Pick<Scalars<Models.Venue>, (typeof homeRouteFields)[number]>;
type LocatedVenue = { id: VenueId; lat: number; lon: number };

const noHomeRoutes = { fromHomeKm: null, fromHomeMin: null, toHomeKm: null, toHomeMin: null };

export function createVenue(db: Db, input: VenueInput): Promise<VenueId> {
  return transaction(db, async (tx) => {
    const id = newId(venueIdSchema);
    await tx.orm.Venue.create({ id, ...input });
    return id;
  });
}

export async function venueName(db: Reader, id: VenueId): Promise<string | undefined> {
  const venue = await db.orm.Venue.where({ id }).select("name").first();
  return venue?.name;
}

export async function hasVenue(tx: Tx, id: VenueId): Promise<boolean> {
  return (await tx.orm.Venue.where({ id }).select("id").first()) !== null;
}

export function updateVenue(
  db: Db,
  id: VenueId,
  input: VenueInput,
): Promise<false | { moved: boolean }> {
  return transaction(db, async (tx) => {
    const current = await tx.orm.Venue.where({ id })
      .select("name", "address", "postalCode", "city", "lat", "lon")
      .first();
    if (current === null) {
      return false;
    }
    const moved = locationQuery(current) !== locationQuery(input);
    const located = current.lat !== null && current.lon !== null;
    const { lat: _lat, lon: _lon, ...fields } = input;
    const kept = located ? fields : input;
    await tx.orm.Venue.where({ id }).updateFirst(moved ? { ...input, ...noHomeRoutes } : kept);
    return { moved };
  });
}

export async function setVenueLocation(db: Db, id: VenueId, lat: number, lon: number) {
  await transaction(db, (tx) => tx.orm.Venue.where({ id }).updateFirst({ lat, lon }));
}

export async function setVenueHomeRoutes(
  tx: Tx,
  venue: LocatedVenue,
  routes: Partial<HomeRoutes>,
): Promise<void> {
  await tx.orm.Venue.where(venue).updateFirst(routes);
}

export async function forgetHomeRoutes(tx: Tx): Promise<void> {
  await tx.orm.Venue.where((venue) =>
    or(venue.fromHomeKm.isNotNull(), venue.toHomeKm.isNotNull()),
  ).updateAll(noHomeRoutes);
}

export async function deleteVenue(db: Db, dataDir: string, id: VenueId): Promise<void> {
  const deleted = await transaction(db, (tx) => tx.orm.Venue.where({ id }).deleteFirst());
  if (deleted) {
    await removeFolder(dataDir, venueFolder(id));
  }
}

export async function listVenues(db: Reader): Promise<VenueSummary[]> {
  const rows = await db.orm.Venue.select("id", "name", "city", "capacity").all();
  return rows.map((row) => toVenueSummary(row)).toSorted(byName);
}

export async function getVenue(db: Reader, id: VenueId): Promise<VenueDetail | undefined> {
  const venue = await db.orm.Venue.where({ id })
    .include("gigs", (gig) =>
      gig
        .select("id", "title", "date", "status", "settledAt")
        .include("tour", (tour) => tour.select("settledAt")),
    )
    .include("contacts", (link) =>
      link.include("contact", (contact) =>
        contact
          .include("venues", (assigned) => assigned.select("venueId"))
          .include("acts", (assigned) => assigned.select("actId"))
          .include("festivals", (assigned) => assigned.select("festivalId")),
      ),
    )
    .first();
  if (!venue) {
    return;
  }
  const { gigs, contacts, ...row } = venue;
  return toVenueDetail(
    row,
    gigs.toSorted((a, b) => Temporal.PlainDate.compare(b.date, a.date)),
    contacts
      .flatMap(({ contact }) => (contact ? [toContactSummary(contact)] : []))
      .toSorted(byName),
  );
}

export async function getVenueLocation(
  db: Reader,
  id: VenueId,
): Promise<VenueLocation | undefined> {
  const location = await db.orm.Venue.where({ id })
    .select(...locationFields)
    .first();
  return location ? { ...location, id: venueIdSchema.parse(location.id) } : undefined;
}
