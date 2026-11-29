import { addressLine, storedAddress } from "#lib/address/address.js";
import { picked } from "#lib/address/address.schema.js";
import type { AddressValue } from "#lib/address/address.types.js";
import { lodgingTypes } from "#lib/enums.js";
import type { LodgingType } from "#lib/enums.js";
import type { LodgingId, UserId } from "#lib/ids.js";
import type { Member } from "#lib/user/user.types.js";

import type { GigAccommodation, Lodging } from "./hospitality.types";

type WithGuests = { guestIds: UserId[] };
type Placed = { address: string; lat: number | null; lon: number | null };

export type SpotLabels = {
  type: (type: LodgingType) => string;
  numbered: (number: number) => string;
};

export function hasAccommodation(accommodation: GigAccommodation): boolean {
  return accommodation.notNeeded || accommodation.spots.length > 0;
}

export function unplacedMembers(
  accommodation: GigAccommodation,
  coming: readonly UserId[],
): UserId[] {
  if (accommodation.notNeeded) {
    return [];
  }
  const placed = new Set(accommodation.spots.flatMap((spot) => spot.guestIds));
  return coming.filter((userId) => !placed.has(userId));
}

export function bedCount(accommodation: GigAccommodation): number {
  return accommodation.spots.reduce((sum, spot) => sum + (spot.beds ?? 0), 0);
}

export function spotOf(accommodation: GigAccommodation, userId: UserId): Lodging | undefined {
  return accommodation.spots.find((spot) => spot.guestIds.includes(userId));
}

export function spotLabel(
  spot: { name: string; type: string | null },
  position: number,
  labels: SpotLabels,
): string {
  const type = lodgingTypes.find((known) => known === spot.type);
  if (spot.name) {
    return spot.name;
  }
  return type === undefined ? labels.numbered(position + 1) : labels.type(type);
}

export function membersWithIds(members: readonly Member[], ids: readonly UserId[]): Member[] {
  return members.filter((member) => ids.includes(member.id));
}

export function moveGuest(spots: WithGuests[], index: number, userId: UserId): void {
  const sleepsHere = spots[index]?.guestIds.includes(userId) ?? false;
  for (const spot of spots) {
    spot.guestIds = spot.guestIds.filter((guestId) => guestId !== userId);
  }
  if (!sleepsHere) {
    spots[index]?.guestIds.push(userId);
  }
}

export function guestCandidates(
  members: readonly Member[],
  coming: readonly UserId[],
  spots: readonly WithGuests[],
  onlyUserId?: UserId,
): Member[] {
  const candidates = membersWithIds(members, [
    ...coming,
    ...spots.flatMap((spot) => spot.guestIds),
  ]);
  return onlyUserId === undefined
    ? candidates
    : candidates.filter((member) => member.id === onlyUserId);
}

export function otherSpotLabels<Spot extends WithGuests>(
  spots: readonly Spot[],
  index: number,
  label: (spot: Spot, position: number) => string,
): Partial<Record<UserId, string>> {
  return Object.fromEntries(
    spots.flatMap((spot, position) =>
      position === index ? [] : spot.guestIds.map((guestId) => [guestId, label(spot, position)]),
    ),
  );
}

type SpotWithId = WithGuests & { id: LodgingId | "" };

function spotIdOf(spots: readonly SpotWithId[], userId: UserId): LodgingId | "" | undefined {
  return spots.find((spot) => spot.guestIds.includes(userId))?.id;
}

export function movesOthers(
  before: readonly SpotWithId[],
  after: readonly SpotWithId[],
  userId: UserId,
): boolean {
  const others = new Set(
    [...before, ...after].flatMap((spot) => spot.guestIds).filter((id) => id !== userId),
  );
  return [...others].some((other) => spotIdOf(after, other) !== spotIdOf(before, other));
}

export function joinsFullSpot(
  before: readonly SpotWithId[],
  after: readonly (SpotWithId & { beds: number | null })[],
  userId: UserId,
): boolean {
  const target = after.find((spot) => spot.guestIds.includes(userId));
  if (target === undefined || (target.id !== "" && target.id === spotIdOf(before, userId))) {
    return false;
  }
  return target.beds !== null && target.guestIds.length > target.beds;
}

export function isFull(spot: Lodging): boolean {
  return spot.beds !== null && spot.guestIds.length >= spot.beds;
}

export type SleepChoice = "mine" | "join" | "switch" | "full";

export function sleepChoice(
  accommodation: GigAccommodation,
  spot: Lodging,
  userId: UserId,
): SleepChoice {
  if (spot.guestIds.includes(userId)) {
    return "mine";
  }
  if (isFull(spot)) {
    return "full";
  }
  return spotOf(accommodation, userId) === undefined ? "join" : "switch";
}

const shownOpenSlots = 6;

export function openSlots(spot: Lodging): number {
  if (spot.beds === null) {
    return 0;
  }
  return Math.min(Math.max(spot.beds - spot.guestIds.length, 0), shownOpenSlots);
}

export function spotAddress(spot: Placed): AddressValue | null {
  return storedAddress({ street: spot.address, postalCode: "", city: "", ...spot });
}

export function placing(spot: Placed): (address: AddressValue | null) => void {
  return (address) => {
    spot.address = address ? addressLine(address) : "";
    spot.lat = address?.lat ?? null;
    spot.lon = address?.lon ?? null;
  };
}

export function needsPicking(spot: Placed): boolean {
  return !picked({ line: spot.address, lat: spot.lat, lon: spot.lon });
}
