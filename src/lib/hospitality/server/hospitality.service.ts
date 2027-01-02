import { gigPeople } from "#lib/gig/server/gigPeople.service.js";
import { lodgingIdSchema, userIdSchema } from "#lib/ids.js";
import type { GigId, LodgingId, UserId } from "#lib/ids.js";
import { newId, positioned, transaction } from "#lib/server/db.js";
import type { Db, Tx } from "#lib/server/db.js";

import { joinsFullSpot, movesOthers } from "../accommodation";
import type { AccommodationInput, HospitalityInput, LodgingInput } from "../hospitality.schema";
import { toLodgingRow } from "./hospitality.mapper";

export type AccommodationResult = "saved" | "notFound" | "othersMoved" | "full";

export type PlaceResult = "placed" | "full" | "notFound" | "memberNotFound";

type Placement = { gigId: GigId; lodgingId: LodgingId; userId: UserId };

export function updateHospitality(db: Db, gigId: GigId, input: HospitalityInput): Promise<boolean> {
  return transaction(
    db,
    async (tx) => (await tx.orm.Gig.where({ id: gigId }).updateFirst(input)) !== null,
  );
}

async function currentSpots(tx: Tx, gigId: GigId) {
  const rows = await tx.orm.Lodging.where({ gigId })
    .include("guests", (guest) => guest.select("userId"))
    .all();
  return rows.map((row) => ({
    id: lodgingIdSchema.parse(row.id),
    guestIds: row.guests.map((guest) => userIdSchema.parse(guest.userId)),
  }));
}

function withKnownIds(spots: LodgingInput[], known: readonly { id: LodgingId }[]): LodgingInput[] {
  const unused = new Set<LodgingId | "">(known.map((spot) => spot.id));
  return spots.map((spot) => ({ ...spot, id: unused.delete(spot.id) ? spot.id : "" }));
}

async function replaceSpots(tx: Tx, gigId: GigId, spots: LodgingInput[]) {
  await tx.orm.Lodging.where({ gigId }).deleteAll();
  const placed = positioned(lodgingIdSchema, { gigId }, spots).map((spot) => ({
    ...spot,
    id: spot.id === "" ? newId(lodgingIdSchema) : spot.id,
  }));
  await tx.orm.Lodging.createAndCount(placed.map((spot) => toLodgingRow(spot)));
  const guests = placed.flatMap((spot) =>
    spot.guestIds.map((userId) => ({ lodgingId: spot.id, gigId, userId })),
  );
  const members = await gigPeople(
    tx,
    gigId,
    guests.map((guest) => guest.userId),
  );
  await tx.orm.LodgingGuest.createAndCount(guests.filter((guest) => members.has(guest.userId)));
}

export function updateAccommodation(
  db: Db,
  gigId: GigId,
  input: AccommodationInput,
  onlyGuest?: UserId,
): Promise<AccommodationResult> {
  return transaction(db, async (tx) => {
    if ((await tx.orm.Gig.where({ id: gigId }).select("id").first()) === null) {
      return "notFound";
    }
    const before = await currentSpots(tx, gigId);
    const spots = withKnownIds(input.spots, before);
    const refused = onlyGuest === undefined ? undefined : refusal(before, spots, onlyGuest);
    if (refused !== undefined) {
      return refused;
    }
    await tx.orm.Gig.where({ id: gigId }).updateFirst({
      accommodationNotNeeded: input.notNeeded,
    });
    await replaceSpots(tx, gigId, spots);
    return "saved";
  });
}

function refusal(
  before: { id: LodgingId; guestIds: UserId[] }[],
  spots: LodgingInput[],
  userId: UserId,
): "othersMoved" | "full" | undefined {
  if (movesOthers(before, spots, userId)) {
    return "othersMoved";
  }
  return joinsFullSpot(before, spots, userId) ? "full" : undefined;
}

export function placeGuest(
  db: Db,
  { gigId, lodgingId, userId }: Placement,
  { respectBeds = false } = {},
): Promise<PlaceResult> {
  return transaction(db, async (tx) => {
    const lodging = await tx.orm.Lodging.where({ id: lodgingId, gigId })
      .include("guests", (guest) => guest.select("userId"))
      .first();
    if (lodging === null) {
      return "notFound";
    }
    if (!(await gigPeople(tx, gigId, [userId])).has(userId)) {
      return "memberNotFound";
    }
    const guestIds = lodging.guests.map((guest) => userIdSchema.parse(guest.userId));
    if (guestIds.includes(userId)) {
      return "placed";
    }
    if (respectBeds && lodging.beds !== null && guestIds.length >= lodging.beds) {
      return "full";
    }
    await tx.orm.LodgingGuest.where({ gigId, userId }).deleteAll();
    await tx.orm.LodgingGuest.create({ lodgingId, gigId, userId });
    return "placed";
  });
}

export async function leaveLodging(
  db: Db,
  { gigId, userId }: Omit<Placement, "lodgingId">,
): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.LodgingGuest.where({ gigId, userId }).deleteAll();
  });
}

export async function removeGuest(db: Db, placement: Placement): Promise<void> {
  await transaction(db, async (tx) => {
    await tx.orm.LodgingGuest.where(placement).deleteAll();
  });
}

export async function releaseGuest(
  tx: Tx,
  gigIds: readonly GigId[],
  userId: UserId,
): Promise<void> {
  await tx.orm.LodgingGuest.where({ userId })
    .where((place) => place.gigId.in([...gigIds]))
    .deleteAll();
}

export async function handOverGuests(tx: Tx, fromId: UserId, toId: UserId): Promise<void> {
  const guests = await tx.orm.LodgingGuest.where({ userId: fromId }).all();
  await tx.orm.LodgingGuest.where({ userId: fromId }).deleteAll();
  const taken = await tx.orm.LodgingGuest.where({ userId: toId }).select("gigId").all();
  const takenGigs = new Set(taken.map((guest) => guest.gigId));
  await tx.orm.LodgingGuest.createAndCount(
    guests
      .filter((guest) => !takenGigs.has(guest.gigId))
      .map(({ lodgingId, gigId }) => ({ lodgingId, gigId, userId: toId })),
  );
}
