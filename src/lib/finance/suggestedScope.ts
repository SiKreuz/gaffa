import { addDays } from "#lib/format.js";
import type { GigId, TourId } from "#lib/ids.js";

import type { SuggestedScope } from "./finance.types";

export type OpenGig = { id: GigId; date: string; tourId: TourId | null; mine: boolean };

type Candidate = { scope: SuggestedScope; first: string; last: string };

const lookBackDays = 7;

function tourCandidates(gigs: readonly OpenGig[]): Candidate[] {
  const tours = new Map<TourId, Candidate & { mine: boolean }>();
  const tourStops = gigs.flatMap(({ tourId, date, mine }) =>
    tourId === null ? [] : [{ tourId, date, mine }],
  );
  for (const { tourId, date, mine } of tourStops) {
    const tour = tours.get(tourId);
    tours.set(tourId, {
      scope: { kind: "tour", tourId },
      first: tour === undefined || date < tour.first ? date : tour.first,
      last: tour === undefined || date > tour.last ? date : tour.last,
      mine: mine || (tour?.mine ?? false),
    });
  }
  return [...tours.values()]
    .filter((tour) => tour.mine)
    .map(({ scope, first, last }) => ({ scope, first, last }));
}

function gigCandidates(gigs: readonly OpenGig[]): Candidate[] {
  return gigs
    .filter((gig) => gig.tourId === null && gig.mine)
    .map((gig) => ({ scope: { kind: "gig", gigId: gig.id }, first: gig.date, last: gig.date }));
}

export function suggestedScope(gigs: readonly OpenGig[], today: string): SuggestedScope | null {
  const candidates = [...tourCandidates(gigs), ...gigCandidates(gigs)];
  const current = candidates.find(({ first, last }) => first <= today && today <= last);
  if (current !== undefined) {
    return current.scope;
  }
  const since = addDays(today, -lookBackDays);
  const recent = candidates
    .filter(({ last }) => since <= last && last < today)
    .reduce<Candidate | null>(
      (best, candidate) => (best === null || candidate.last > best.last ? candidate : best),
      null,
    );
  return recent?.scope ?? null;
}
