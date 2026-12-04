import { faker } from "@faker-js/faker/locale/en";

import type { FestivalInput } from "#lib/festival/festival.schema.js";
import { createFestival } from "#lib/festival/server/festival.service.js";
import { addDays } from "#lib/format.js";

import type { Db } from "./db";

export function buildFestivalInput(overrides: Partial<FestivalInput> = {}): FestivalInput {
  const startDate = faker.date
    .between({ from: "2028-01-01", to: "2028-12-01" })
    .toISOString()
    .slice(0, 10);
  const endDate = addDays(startDate, faker.number.int({ min: 0, max: 3 }));
  return {
    name: `${faker.word.adjective()} ${faker.music.genre()} ${faker.string.alphanumeric(6)}`,
    startDate,
    endDate,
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
