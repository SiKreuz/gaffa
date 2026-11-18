import { faker } from "@faker-js/faker";

import { gigNeighbourSchema } from "#lib/gig/gig.types.js";
import type { GigNeighbour } from "#lib/gig/gig.types.js";

export const buildGigNeighbour = (overrides: Partial<GigNeighbour> = {}): GigNeighbour =>
  gigNeighbourSchema.parse({
    id: faker.string.uuid(),
    date: faker.date.future().toISOString().slice(0, 10),
    ...overrides,
  });
