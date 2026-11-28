import { faker } from "@faker-js/faker";

import { tourLegSchema, tourStopSchema } from "#lib/tour/tour.types.js";
import type { TourLeg, TourStop } from "#lib/tour/tour.types.js";

import { buildTravelDefaults } from "./fixtures";

export const buildTourLeg = (overrides: Partial<TourLeg> = {}): TourLeg =>
  tourLegSchema.parse({
    tour: { id: faker.string.uuid(), name: `${faker.location.city()} Tour` },
    from: null,
    returnsHome: false,
    travel: buildTravelDefaults(),
    ...overrides,
  });

export const buildTourStop = (overrides: Partial<TourStop> = {}): TourStop =>
  tourStopSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.future().toISOString().slice(0, 10),
    status: "confirmed",
    invoiceStatus: "open",
    dealType: "fixedFee",
    venue: null,
    distanceKm: null,
    returnKm: null,
    routeError: null,
    tolls: null,
    petrolPrice: null,
    dieselPrice: null,
    cars: [],
    ownTravel: false,
    ...overrides,
  });
