import { dayText } from "#lib/server/clock.js";
import type { Models, Scalars } from "#lib/server/db.js";

import { crewOfferSchema, unneededGigSchema } from "../crewOffer.types";
import type { CrewOffer, UnneededGig } from "../crewOffer.types";
import { startOf } from "./gig.mapper";

type UnneededRow = Pick<Scalars<Models.Gig>, "id" | "title" | "date"> & {
  venue: Pick<Scalars<Models.Venue>, "name" | "city"> | null;
};

type OfferRow = UnneededRow &
  Pick<Scalars<Models.Gig>, "status"> & {
    timetable: Pick<Scalars<Models.TimetableEntry>, "position" | "kind" | "start">[];
    crewAnswers: Pick<Scalars<Models.CrewAnswer>, "answer">[];
  };

export function toUnneededGig(row: UnneededRow): UnneededGig {
  return unneededGigSchema.parse({
    id: row.id,
    title: row.title,
    date: dayText(row.date),
    venue: row.venue && { name: row.venue.name, city: row.venue.city },
  });
}

export function toCrewOffer(row: OfferRow): CrewOffer {
  return crewOfferSchema.parse({
    ...toUnneededGig(row),
    status: row.status,
    departure: startOf(row, "departure"),
    getIn: startOf(row, "getin"),
    showTime: startOf(row, "show"),
    answer: row.crewAnswers[0]?.answer ?? null,
  });
}
