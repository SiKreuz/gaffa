import { newId, transaction } from "#lib/server/db.js";
import type { Db, Models, Reader, Scalars } from "#lib/server/db.js";
import { byName, compareText } from "#lib/sort.js";

import type { VenueInput } from "../venue.schema";
import type { VenueDetail, VenueSummary } from "../venue.types";
import { toVenueDetail, toVenueSummary } from "./venue.mapper";

export type VenueLocation = Pick<
  Scalars<Models.Venue>,
  "id" | "name" | "address" | "city" | "lat" | "lon"
>;

export function createVenue(db: Db, input: VenueInput): Promise<string> {
  return transaction(db, async (tx) => {
    const id = newId();
    await tx.orm.Venue.create({ id, ...input });
    return id;
  });
}

export async function findOrCreateVenue(db: Db, name: string): Promise<string> {
  const venues = await db.orm.Venue.select("id", "name").all();
  const existing = venues.find((venue) => compareText(venue.name, name) === 0);
  if (existing) return existing.id;
  return createVenue(db, {
    name,
    address: "",
    city: "",
    capacity: null,
    website: "",
    loadIn: "",
    stage: "",
    notes: "",
  });
}

export async function updateVenue(db: Db, id: string, input: VenueInput) {
  await transaction(db, async (tx) => {
    const current = await tx.orm.Venue.where({ id }).select("address", "city").first();
    const moved = current?.address !== input.address || current.city !== input.city;
    await tx.orm.Venue.where({ id }).update(moved ? { ...input, lat: null, lon: null } : input);
  });
}

export async function setVenueLocation(db: Db, id: string, lat: number, lon: number) {
  await transaction(db, (tx) => tx.orm.Venue.where({ id }).update({ lat, lon }));
}

export async function deleteVenue(db: Db, id: string) {
  await transaction(db, (tx) => tx.orm.Venue.where({ id }).delete());
}

export async function listVenues(db: Reader): Promise<VenueSummary[]> {
  const rows = await db.orm.Venue.select("id", "name", "city", "capacity").all();
  return rows.map((row) => toVenueSummary(row)).toSorted(byName);
}

export async function getVenue(db: Reader, id: string): Promise<VenueDetail | undefined> {
  const venue = await db.orm.Venue.where({ id })
    .include("gigs", (gig) => gig.select("id", "title", "date", "status"))
    .first();
  if (!venue) return;
  const { gigs, ...row } = venue;
  return toVenueDetail(
    row,
    gigs.toSorted((a, b) => b.date.localeCompare(a.date)),
  );
}

export async function getVenueLocation(db: Reader, id: string): Promise<VenueLocation | undefined> {
  const location = await db.orm.Venue.where({ id })
    .select("id", "name", "address", "city", "lat", "lon")
    .first();
  return location ?? undefined;
}
