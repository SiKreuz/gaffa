import { faker } from "@faker-js/faker/locale/en";

import { crewSettlementSchema } from "#lib/finance/crewSettlement.types.js";
import type { CrewSettlement } from "#lib/finance/crewSettlement.types.js";
import { crewGigSchema, crewGigSummarySchema } from "#lib/gig/crewGig.types.js";
import type { CrewGig, CrewGigSummary } from "#lib/gig/crewGig.types.js";
import { crewOfferDetailSchema, crewOfferSchema } from "#lib/gig/crewOffer.types.js";
import type { CrewOffer, CrewOfferDetail } from "#lib/gig/crewOffer.types.js";

import { buildGigDetail } from "./fixtures";

export const buildCrewGig = (overrides: Partial<CrewGig> = {}): CrewGig =>
  crewGigSchema.parse({
    ...buildGigDetail(),
    coming: [],
    figures: { travel: null, roundTrip: true, support: null },
    answers: [],
    ...overrides,
  });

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
    settled: false,
    answer: null,
    ...overrides,
  });

export const buildCrewOffer = (overrides: Partial<CrewOffer> = {}): CrewOffer =>
  crewOfferSchema.parse({ ...buildCrewGigSummary(), ...overrides });

export const buildCrewOfferDetail = (overrides: Partial<CrewOfferDetail> = {}): CrewOfferDetail =>
  crewOfferDetailSchema.parse({ ...buildCrewOffer(), expectedPay: null, ...overrides });

export const buildCrewSettlement = (overrides: Partial<CrewSettlement> = {}): CrewSettlement =>
  crewSettlementSchema.parse({
    booked: false,
    comparison: { lines: [], result: { expected: null, actual: 0, difference: null } },
    over: false,
    tour: null,
    split: null,
    expected: null,
    ...overrides,
  });
