import { addressLine, coordinateOf, storedAddress } from "#lib/address/address.js";
import type { AddressValue } from "#lib/address/address.types.js";

import type { Venue } from "./venue.types";

type PostalVenue = { address: string; postalCode: string; city: string };

export function postalAddress({ address, postalCode, city }: PostalVenue): string {
  return addressLine({ street: address, postalCode, city });
}

export function locationQuery(venue: PostalVenue & { name: string }): string {
  return postalAddress(venue) || venue.name;
}

export function venueAddress(venue?: Venue, posted?: Record<string, string>): AddressValue | null {
  if (posted !== undefined) {
    return storedAddress({
      street: posted.address ?? "",
      postalCode: posted.postalCode ?? "",
      city: posted.city ?? "",
      lat: coordinateOf(posted.lat),
      lon: coordinateOf(posted.lon),
    });
  }
  if (venue === undefined) {
    return null;
  }
  const { address, postalCode, city, lat, lon } = venue;
  return storedAddress({ street: address, postalCode, city, lat, lon });
}
