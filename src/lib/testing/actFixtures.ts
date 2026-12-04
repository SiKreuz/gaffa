import { faker } from "@faker-js/faker/locale/en";

import { actSchema } from "#lib/act/act.types.js";
import type { Act } from "#lib/act/act.types.js";

export const buildAct = (overrides: Partial<Act> = {}): Act =>
  actSchema.parse({
    id: faker.string.uuid(),
    name: faker.music.artist(),
    city: faker.location.city(),
    link: faker.internet.url(),
    notes: faker.lorem.sentence(),
    ...overrides,
  });
