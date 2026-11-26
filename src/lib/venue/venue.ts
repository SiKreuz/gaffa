type PostalVenue = { address: string; postalCode: string; city: string };

export function postalAddress({ address, postalCode, city }: PostalVenue): string {
  const place = [postalCode, city].filter(Boolean).join(" ");
  return [address, place].filter(Boolean).join(", ");
}

export function locationQuery(venue: PostalVenue & { name: string }): string {
  return postalAddress(venue) || venue.name;
}
