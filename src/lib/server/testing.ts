import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { faker } from "@faker-js/faker";
import { createSqliteControlClient } from "@prisma/orm-sqlite/control";
import { test as base } from "vitest";

import type { ContactInput } from "#lib/contact/contact.schema.js";
import { createAssignedContact } from "#lib/contact/server/contact.service.js";
import type { DealInput } from "#lib/deal/deal.schema.js";
import { lodgingTypes, backlineProviders, contactRoles, dealTypes, fuelTypes } from "#lib/enums.js";
import type { GigStatus } from "#lib/enums.js";
import { addDays } from "#lib/format.js";
import type { GigBasicsInput } from "#lib/gig/gig.schema.js";
import { createGig } from "#lib/gig/server/gig.service.js";
import type { NewGig } from "#lib/gig/server/gig.service.js";
import type {
  AccommodationInput,
  HospitalityInput,
  LodgingInput,
} from "#lib/hospitality/hospitality.schema.js";
import type { VenueId } from "#lib/ids.js";
import type { RehearsalInput } from "#lib/rehearsal/rehearsal.schema.js";
import { createRehearsal } from "#lib/rehearsal/server/rehearsal.service.js";
import type { BrandingInput, SettingsInput } from "#lib/settings/settings.schema.js";
import type { SongInput } from "#lib/song/song.schema.js";
import type { BacklineItemInput, TechInput } from "#lib/tech/tech.schema.js";
import { buildDealAmounts } from "#lib/testing/dealInputs.js";
import { buildRehearsalInput } from "#lib/testing/rehearsalFixtures.js";
import type { TourInput, TourTravelInput } from "#lib/tour/tour.schema.js";
import type { CarInput } from "#lib/travel/car.schema.js";
import type { TravelInput } from "#lib/travel/travel.schema.js";
import { upsertUserFromClaims } from "#lib/user/server/user.service.js";
import type { UserClaims } from "#lib/user/server/user.service.js";
import { createVenue } from "#lib/venue/server/venue.service.js";
import type { VenueInput } from "#lib/venue/venue.schema.js";

import contractJson from "../../../prisma/contract.json" with { type: "json" };
import { createDb, transaction } from "./db";

type GigRequest = Required<Pick<NewGig, "requestedAt" | "followUpOn" | "requestedById">>;

function buildGigRequest(status: GigStatus, overrides: Partial<GigRequest>): GigRequest {
  const recent = faker.date.recent({ days: 14 }).toISOString().slice(0, 10);
  const { requestedAt = status === "requested" ? recent : null } = overrides;
  const { followUpOn = requestedAt === null ? null : addDays(requestedAt, 14) } = overrides;
  return { requestedAt, followUpOn, requestedById: overrides.requestedById ?? null };
}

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
    if (!result.ok) {
      throw result.failure;
    }
  } finally {
    await client.close();
  }
}

export const buildVenueInput = (overrides: Partial<VenueInput> = {}): VenueInput => ({
  name: faker.company.name(),
  address: faker.location.streetAddress(),
  postalCode: faker.location.zipCode("#####"),
  city: faker.location.city(),
  capacity: faker.number.int({ min: 50, max: 1000 }),
  website: faker.internet.url(),
  loadIn: faker.lorem.sentence(),
  stage: "6x4m",
  notes: faker.lorem.sentence(),
  lat: null,
  lon: null,
  ...overrides,
});

export const buildContactInput = (overrides: Partial<ContactInput> = {}): ContactInput => ({
  name: faker.person.fullName(),
  phone: faker.phone.number(),
  email: faker.internet.email(),
  notes: "",
  roles: [faker.helpers.arrayElement(contactRoles)],
  ...overrides,
});

export const buildGigBasicsInput = (overrides: Partial<GigBasicsInput> = {}): GigBasicsInput => ({
  title: faker.music.album(),
  date: faker.date.future().toISOString().slice(0, 10),
  type: "club",
  venueId: null,
  tourId: null,
  headlinerId: null,
  festivalId: null,
  notes: "",
  answerBy: null,
  ...overrides,
});

export const buildTourInput = (overrides: Partial<TourInput> = {}): TourInput => ({
  name: `${faker.location.city()} ${faker.date.future().getFullYear()}`,
  ...overrides,
});

export const buildTourTravelInput = (
  overrides: Partial<TourTravelInput> = {},
): TourTravelInput => ({
  petrolPrice: faker.number.float({ min: 1.5, max: 2.1, fractionDigits: 2 }),
  dieselPrice: faker.number.float({ min: 1.4, max: 2, fractionDigits: 2 }),
  carIds: [],
  ...overrides,
});

export const buildCarInput = (overrides: Partial<CarInput> = {}): CarInput => ({
  name: faker.vehicle.model(),
  consumption: faker.number.float({ min: 5, max: 12, fractionDigits: 1 }),
  fuel: faker.helpers.arrayElement(fuelTypes),
  seats: faker.number.int({ min: 2, max: 9 }),
  ratePerKm: faker.number.float({ min: 0.2, max: 0.5, fractionDigits: 2 }),
  ...overrides,
});

export const buildSettingsInput = (overrides: Partial<SettingsInput> = {}): SettingsInput => ({
  homeAddress: `${faker.location.streetAddress()}, ${faker.location.city()}`,
  petrolPrice: faker.number.float({ min: 1.5, max: 2.1, fractionDigits: 2 }),
  dieselPrice: faker.number.float({ min: 1.4, max: 2, fractionDigits: 2 }),
  homeLat: null,
  homeLon: null,
  ...overrides,
});

export const buildBrandingInput = (overrides: Partial<BrandingInput> = {}): BrandingInput => ({
  bandName: faker.music.artist(),
  brandColor: faker.color.rgb({ casing: "lower" }),
  ...overrides,
});

export const buildBacklineItemInput = (
  overrides: Partial<BacklineItemInput> = {},
): BacklineItemInput => ({
  name: faker.music.genre(),
  provider: faker.helpers.arrayElement(backlineProviders),
  note: faker.lorem.words(),
  ...overrides,
});

export const buildTechInput = (overrides: Partial<TechInput> = {}): TechInput => ({
  soundEngineer: "",
  riderSent: faker.datatype.boolean(),
  techNotes: faker.lorem.sentence(),
  backline: faker.helpers.multiple(() => buildBacklineItemInput(), { count: { min: 1, max: 3 } }),
  ...overrides,
});

export const buildDealInput = (overrides: Partial<DealInput> = {}): DealInput => {
  const dealType = overrides.dealType ?? faker.helpers.arrayElement(dealTypes);
  const links = faker.helpers.multiple(
    () => ({ label: faker.company.name(), url: faker.internet.url() }),
    { count: { min: 1, max: 3 } },
  );
  return {
    dealType,
    ...buildDealAmounts(dealType),
    dealNotes: faker.lorem.sentence(),
    presaleLinks: dealType === "donation" ? [] : links,
    ...overrides,
  };
};

export const buildHospitalityInput = (
  overrides: Partial<HospitalityInput> = {},
): HospitalityInput => ({
  catering: faker.datatype.boolean(),
  drinks: faker.lorem.words(),
  buyout: faker.number.int({ min: 5, max: 50 }),
  hospitalityNotes: faker.lorem.sentence(),
  ...overrides,
});

export const buildLodgingInput = (overrides: Partial<LodgingInput> = {}): LodgingInput => ({
  id: "",
  type: faker.helpers.arrayElement(lodgingTypes),
  name: faker.person.fullName(),
  address: `${faker.location.streetAddress()}, ${faker.location.city()}`,
  contact: faker.phone.number(),
  link: faker.internet.url(),
  beds: faker.number.int({ min: 1, max: 8 }),
  checkIn: `${faker.number.int({ min: 12, max: 23 })}:00`,
  breakfast: faker.datatype.boolean(),
  paid: faker.datatype.boolean(),
  notes: faker.lorem.sentence(),
  guestIds: [],
  lat: null,
  lon: null,
  ...overrides,
});

export const buildAccommodationInput = (
  overrides: Partial<AccommodationInput> = {},
): AccommodationInput => ({
  notNeeded: false,
  spots: [buildLodgingInput()],
  ...overrides,
});

export const buildTravelInput = (overrides: Partial<TravelInput> = {}): TravelInput => ({
  distanceKm: faker.number.int({ min: 10, max: 600 }),
  durationMin: faker.number.int({ min: 15, max: 420 }),
  returnKm: faker.number.int({ min: 10, max: 600 }),
  returnMin: faker.number.int({ min: 15, max: 420 }),
  petrolPrice: faker.number.float({ min: 1.5, max: 2.1, fractionDigits: 2 }),
  dieselPrice: faker.number.float({ min: 1.4, max: 2, fractionDigits: 2 }),
  tolls: faker.number.float({ min: 0, max: 40, fractionDigits: 2 }),
  carIds: [],
  ownTravel: false,
  ...overrides,
});

export const buildSongInput = (overrides: Partial<SongInput> = {}): SongInput => ({
  title: faker.music.songName(),
  durationSec: faker.number.int({ min: 90, max: 420 }),
  notes: faker.lorem.sentence(),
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
    const root = await mkdtemp(join(tmpdir(), `gaffa-${task.id}-`));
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
  .extend(
    "insertContact",
    ({ db }) =>
      async ({
        venueId: givenVenueId,
        ...overrides
      }: Partial<ContactInput> & { venueId?: VenueId } = {}) => {
        const venueId = givenVenueId ?? (await createVenue(db, buildVenueInput()));
        const input = buildContactInput(overrides);
        const id = await createAssignedContact(db, input, { kind: "venue", id: venueId });
        if (id === undefined) {
          throw new Error("insertContact needs an existing venue");
        }
        return { id, venueId, owners: [{ kind: "venue" as const, id: venueId }], ...input };
      },
  )
  .extend(
    "insertGig",
    ({ db }) =>
      async (
        overrides: Partial<Omit<NewGig, "status"> & { status: GigStatus } & GigRequest> = {},
      ) => {
        const { title, date, venueId, answerBy } = buildGigBasicsInput(overrides);
        const input = { title, date, venueId };
        const { status = "pending" } = overrides;
        const request = buildGigRequest(status, overrides);
        const id = await createGig(db, { ...input, answerBy });
        await transaction(db, (tx) => tx.orm.Gig.where({ id }).update({ status, ...request }));
        return { id, status, ...input };
      },
  )
  .extend("insertRehearsal", ({ db }) => async (overrides: Partial<RehearsalInput> = {}) => {
    const input = buildRehearsalInput(overrides);
    return { id: await createRehearsal(db, input), ...input };
  })
  .extend("insertUser", ({ db }) => async (overrides: Partial<UserClaims> = {}) => {
    const claims = userClaims(overrides);
    return { ...(await upsertUserFromClaims(db, claims)), ...claims };
  })
  .extend("insertCrew", ({ db, insertUser }) => async (overrides: Partial<UserClaims> = {}) => {
    const user = await insertUser(overrides);
    await transaction(db, (tx) => tx.orm.User.where({ id: user.id }).update({ role: "crew" }));
    return { ...user, role: "crew" as const };
  });
