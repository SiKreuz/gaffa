import { faker } from "@faker-js/faker/locale/en";

import type { RehearsalInput, RehearsalSeriesInput } from "#lib/rehearsal/rehearsal.schema.js";
import { rehearsalSchema, rehearsalSeriesSummarySchema } from "#lib/rehearsal/rehearsal.types.js";
import type { Rehearsal, RehearsalSeriesSummary } from "#lib/rehearsal/rehearsal.types.js";

export const buildRehearsal = (overrides: Partial<Rehearsal> = {}): Rehearsal =>
  rehearsalSchema.parse({
    id: faker.string.uuid(),
    date: faker.date.soon({ days: 60 }).toISOString().slice(0, 10),
    endDate: null,
    start: "19:00",
    end: "22:00",
    place: faker.location.street(),
    notes: "",
    cancelled: false,
    series: null,
    detached: false,
    rsvps: [],
    ...overrides,
  });

export const buildRehearsalInput = (overrides: Partial<RehearsalInput> = {}): RehearsalInput => ({
  date: faker.date.soon({ days: 60 }).toISOString().slice(0, 10),
  endDate: null,
  start: "19:00",
  end: "22:00",
  place: faker.location.street(),
  notes: faker.lorem.sentence(),
  ...overrides,
});

export const buildRehearsalSeriesInput = (
  overrides: Partial<RehearsalSeriesInput> = {},
): RehearsalSeriesInput => ({
  weekday: "tue",
  from: faker.date.soon({ days: 60 }).toISOString().slice(0, 10),
  until: null,
  start: "19:00",
  end: "22:00",
  place: faker.location.street(),
  notes: faker.lorem.sentence(),
  ...overrides,
});

export const buildRehearsalSeriesSummary = (
  overrides: Partial<RehearsalSeriesSummary> = {},
): RehearsalSeriesSummary =>
  rehearsalSeriesSummarySchema.parse({
    id: faker.string.uuid(),
    weekday: "tue",
    start: "19:00",
    end: "22:00",
    place: faker.location.street(),
    autoYes: false,
    ...overrides,
  });
