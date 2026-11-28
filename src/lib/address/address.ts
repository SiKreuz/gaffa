import { postalAddress } from "#lib/venue/venue.js";

type PostalParts = { street: string; postalCode: string; city: string };

export function addressLine({ street, postalCode, city }: PostalParts): string {
  return postalAddress({ address: street, postalCode, city });
}
