import { faker } from "@faker-js/faker/locale/en";

import { festivalDetailSchema, festivalSummarySchema } from "#lib/festival/festival.types.js";
import type { FestivalDetail, FestivalSummary } from "#lib/festival/festival.types.js";

export const buildFestivalSummary = (overrides: Partial<FestivalSummary> = {}): FestivalSummary =>
  festivalSummarySchema.parse({
    id: faker.string.uuid(),
    name: faker.music.genre(),
    startDate: "2027-06-11",
    endDate: "2027-06-13",
    city: faker.location.city(),
    ...overrides,
  });

export const buildFestivalDetail = (overrides: Partial<FestivalDetail> = {}): FestivalDetail =>
  festivalDetailSchema.parse({
    id: faker.string.uuid(),
    name: faker.music.genre(),
    startDate: "2027-06-11",
    endDate: "2027-06-13",
    venueId: null,
    link: "",
    notes: "",
    venue: null,
    contacts: [],
    gigs: [],
    ...overrides,
  });
