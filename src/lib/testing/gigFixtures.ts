import { faker } from "@faker-js/faker/locale/en";

import { gigNeighbourSchema, supportActSchema } from "#lib/gig/gig.types.js";
import type { GigNeighbour, SupportAct } from "#lib/gig/gig.types.js";

export const buildGigNeighbour = (overrides: Partial<GigNeighbour> = {}): GigNeighbour =>
  gigNeighbourSchema.parse({
    id: faker.string.uuid(),
    date: faker.date.future().toISOString().slice(0, 10),
    ...overrides,
  });

export const buildSupportAct = (overrides: Partial<SupportAct> = {}): SupportAct =>
  supportActSchema.parse({
    id: faker.string.uuid(),
    actId: faker.string.uuid(),
    name: faker.music.artist(),
    link: faker.internet.url(),
    stageTime: "20:00",
    sharesBackline: false,
    fee: null,
    ...overrides,
  });
