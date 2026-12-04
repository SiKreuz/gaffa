import { faker } from "@faker-js/faker/locale/en";

import type { FestivalInput } from "#lib/festival/festival.schema.js";
import { createFestival } from "#lib/festival/server/festival.service.js";

import type { Db } from "./db";

export function buildFestivalInput(overrides: Partial<FestivalInput> = {}): FestivalInput {
  const start = Temporal.PlainDate.from("2028-01-01").add({
    days: faker.number.int({ min: 0, max: 334 }),
  });
  const startDate = start.toString();
  const endDate = start.add({ days: faker.number.int({ min: 0, max: 3 }) }).toString();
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
