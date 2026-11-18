import { compareText } from "#lib/sort.js";

export function findByName<Named extends { name: string }>(
  venues: Named[],
  name: string,
): Named | undefined {
  const wanted = name.trim();
  return venues.find((venue) => compareText(venue.name, wanted) === 0);
}

type PlacedVenue = { name: string; city: string };

export function venueChoices<Placed extends PlacedVenue>(
  venues: Placed[],
): { venue: Placed; value: string }[] {
  return venues.map((venue) => {
    const shared = venues.some(
      (other) => other !== venue && compareText(other.name, venue.name) === 0,
    );
    const value = shared && venue.city !== "" ? `${venue.name} (${venue.city})` : venue.name;
    return { venue, value };
  });
}

export function findVenue<Placed extends PlacedVenue>(
  venues: Placed[],
  typed: string,
): Placed | undefined {
  const wanted = typed.trim();
  const picked = venueChoices(venues).find((choice) => compareText(choice.value, wanted) === 0);
  return picked?.venue ?? findByName(venues, typed);
}

type PostalVenue = { address: string; postalCode: string; city: string };

export function postalAddress({ address, postalCode, city }: PostalVenue): string {
  const place = [postalCode, city].filter(Boolean).join(" ");
  return [address, place].filter(Boolean).join(", ");
}

export function locationQuery(venue: PostalVenue & { name: string }): string {
  return postalAddress(venue) || venue.name;
}
