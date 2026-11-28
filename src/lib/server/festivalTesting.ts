import { faker } from "@faker-js/faker";

import type { FestivalInput } from "#lib/festival/festival.schema.js";
import { createFestival } from "#lib/festival/server/festival.service.js";

import type { Db } from "./db";

export function buildFestivalInput(overrides: Partial<FestivalInput> = {}): FestivalInput {
  const start = faker.date.future({ years: 1 }).toISOString().slice(0, 10);
  const end = new Date(Date.parse(`${start}T00:00:00Z`) + 2 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  return {
    name: `${faker.word.adjective()} ${faker.music.genre()}`,
    startDate: start,
    endDate: end,
    venueId: null,
    link: "",
    notes: faker.lorem.sentence(),
    ...overrides,
  };
}

export async function insertFestival(db: Db, overrides: Partial<FestivalInput> = {}) {
  const input = buildFestivalInput(overrides);
  const id = await createFestival(db, input);
  if (id === undefined) {
    throw new Error("insertFestival needs a free name");
  }
  return { id, ...input };
}
