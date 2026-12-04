import { faker } from "@faker-js/faker/locale/en";

import { crewGigSummarySchema } from "#lib/gig/crewGig.types.js";
import type { CrewGigSummary } from "#lib/gig/crewGig.types.js";

export const buildCrewGigSummary = (overrides: Partial<CrewGigSummary> = {}): CrewGigSummary =>
  crewGigSummarySchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "confirmed",
    venue: { name: faker.company.name(), city: faker.location.city() },
    tour: null,
    departure: "",
    getIn: "",
    showTime: "",
    sleepsAt: null,
    accommodationNotNeeded: false,
    car: null,
    ...overrides,
  });
