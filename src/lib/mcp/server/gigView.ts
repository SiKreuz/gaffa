import type { GigDetail } from "#lib/gig/gig.types.js";

export function gigRow(gig: GigDetail) {
  return {
    id: gig.id,
    title: gig.basics.title,
    date: gig.basics.date,
    status: gig.basics.status,
    type: gig.basics.type,
    venue: gig.venue && { id: gig.venue.id, name: gig.venue.name, city: gig.venue.city },
    tourId: gig.basics.tourId,
  };
}

export function gigView(gig: GigDetail) {
  return {
    ...gigRow(gig),
    basics: gig.basics,
    headliner: gig.headliner,
    festival: gig.festival,
    lineup: gig.lineup.map(({ actId, name, stageTime, sharesBackline, fee }) => ({
      actId,
      name,
      stageTime,
      sharesBackline,
      fee,
    })),
    deal: gig.deal,
    answers: gig.rsvps.map(({ userId, answer }) => ({ userId, answer })),
    settled: gig.settled,
  };
}
