import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { faker } from "@faker-js/faker";
import { createSqliteControlClient } from "@prisma/orm-sqlite/control";
import { test as base } from "vitest";

import type { ContactInput } from "#lib/contact/contact.schema.js";
import { createContact } from "#lib/contact/server/contact.service.js";
import type { GigBasicsInput } from "#lib/gig/gig.schema.js";
import { createGig } from "#lib/gig/server/gig.service.js";
import type { NewGig } from "#lib/gig/server/gig.service.js";
import { upsertUserFromClaims } from "#lib/user/server/user.service.js";
import type { UserClaims } from "#lib/user/server/user.service.js";
import { createVenue } from "#lib/venue/server/venue.service.js";
import type { VenueInput } from "#lib/venue/venue.schema.js";

import contractJson from "../../../prisma/contract.json" with { type: "json" };
import { createDb } from "./db";

const migrationsDir = join(process.cwd(), "prisma/migrations");

async function migrate(path: string) {
  const client = createSqliteControlClient({ connection: path });
  try {
    const result = await client.migrate({
      contract: contractJson,
      migrationsDir,
      connection: path,
      invocation: { cwd: process.cwd(), configPath: undefined, dbGiven: false },
    });
    if (!result.ok) throw result.failure;
  } finally {
    await client.close();
  }
}

export const buildVenueInput = (overrides: Partial<VenueInput> = {}): VenueInput => ({
  name: faker.company.name(),
  address: faker.location.streetAddress(),
  city: faker.location.city(),
  capacity: faker.number.int({ min: 50, max: 1000 }),
  website: faker.internet.url(),
  loadIn: faker.lorem.sentence(),
  stage: "6x4m",
  notes: faker.lorem.sentence(),
  ...overrides,
});

export const buildContactInput = (overrides: Partial<ContactInput> = {}): ContactInput => ({
  name: faker.person.fullName(),
  company: faker.company.name(),
  phone: faker.phone.number(),
  email: faker.internet.email(),
  notes: "",
  ...overrides,
});

export const buildGigBasicsInput = (overrides: Partial<GigBasicsInput> = {}): GigBasicsInput => ({
  title: faker.music.album(),
  date: faker.date.future().toISOString().slice(0, 10),
  status: "anfrage",
  type: "club",
  venueId: null,
  tourId: null,
  notes: "",
  ...overrides,
});

export const userClaims = (overrides: Partial<UserClaims> = {}): UserClaims => ({
  sub: faker.string.uuid(),
  email: faker.internet.email(),
  name: faker.person.fullName(),
  ...overrides,
});

export const test = base
  .extend("root", async ({ task }, { onCleanup }) => {
    const root = await mkdtemp(join(tmpdir(), `gigorga-${task.id}-`));
    onCleanup(() => rm(root, { recursive: true, force: true }));
    return root;
  })
  .extend("db", async ({ root }, { onCleanup }) => {
    const path = join(root, "test.db");
    await migrate(path);
    const db = createDb(path);
    onCleanup(() => db.close());
    return db;
  })
  .extend("insertVenue", ({ db }) => async (overrides: Partial<VenueInput> = {}) => {
    const input = buildVenueInput(overrides);
    return { id: await createVenue(db, input), ...input };
  })
  .extend("insertContact", ({ db }) => async (overrides: Partial<ContactInput> = {}) => {
    const input = buildContactInput(overrides);
    return { id: await createContact(db, input), ...input };
  })
  .extend("insertGig", ({ db }) => async (overrides: Partial<NewGig> = {}) => {
    const { title, date, status, venueId } = buildGigBasicsInput(overrides);
    const input = { title, date, status, venueId };
    return { id: await createGig(db, input), ...input };
  })
  .extend("insertUser", ({ db }) => async (overrides: Partial<UserClaims> = {}) => {
    const claims = userClaims(overrides);
    return { ...(await upsertUserFromClaims(db, claims)), ...claims };
  });
