import { faker } from "@faker-js/faker";

import { rehearsalSchema } from "#lib/rehearsal/rehearsal.types.js";
import type { Rehearsal } from "#lib/rehearsal/rehearsal.types.js";

export const buildRehearsal = (overrides: Partial<Rehearsal> = {}): Rehearsal =>
  rehearsalSchema.parse({
    id: faker.string.uuid(),
    date: faker.date.soon({ days: 60 }).toISOString().slice(0, 10),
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
