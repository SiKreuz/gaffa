import { compareText } from "#lib/sort.js";

export function findByName<Named extends { name: string }>(
  venues: Named[],
  name: string,
): Named | undefined {
  const wanted = name.trim();
  return venues.find((venue) => compareText(venue.name, wanted) === 0);
}
