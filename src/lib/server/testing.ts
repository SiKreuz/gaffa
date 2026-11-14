import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { faker } from "@faker-js/faker";
import { createSqliteControlClient } from "@prisma/orm-sqlite/control";
import { test as base } from "vitest";

import type { ContactInput } from "#lib/contact/contact.schema.js";
import { createContact } from "#lib/contact/server/contact.service.js";
import type { DealInput } from "#lib/deal/deal.schema.js";
import {
  accommodationTypes,
  backlineProviders,
  contactRoles,
  dealTypes,
  fuelTypes,
  invoiceStatuses,
} from "#lib/enums.js";
import type { GigStatus } from "#lib/enums.js";
import type { GigBasicsInput } from "#lib/gig/gig.schema.js";
import { createGig } from "#lib/gig/server/gig.service.js";
import type { NewGig } from "#lib/gig/server/gig.service.js";
import type { AccommodationInput, HospitalityInput } from "#lib/hospitality/hospitality.schema.js";
import type { RehearsalInput } from "#lib/rehearsal/rehearsal.schema.js";
import { createRehearsal } from "#lib/rehearsal/server/rehearsal.service.js";
import type { DiscordWebhookInput, SettingsInput } from "#lib/settings/settings.schema.js";
import type { SongInput } from "#lib/song/song.schema.js";
import type { SoundEngineerInput } from "#lib/tech/soundEngineer.schema.js";
import type { BacklineItemInput, TechInput } from "#lib/tech/tech.schema.js";
import type { TourInput, TourTravelInput } from "#lib/tour/tour.schema.js";
import type { CarInput } from "#lib/travel/car.schema.js";
import type { TravelInput } from "#lib/travel/travel.schema.js";
import { upsertUserFromClaims } from "#lib/user/server/user.service.js";
import type { UserClaims } from "#lib/user/server/user.service.js";
import { createVenue } from "#lib/venue/server/venue.service.js";
import type { VenueInput } from "#lib/venue/venue.schema.js";

import contractJson from "../../../prisma/contract.json" with { type: "json" };
import { createDb, transaction } from "./db";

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
  ...overrides,
});

export const buildSettingsInput = (overrides: Partial<SettingsInput> = {}): SettingsInput => ({
  homeAddress: `${faker.location.streetAddress()}, ${faker.location.city()}`,
  petrolPrice: faker.number.float({ min: 1.5, max: 2.1, fractionDigits: 2 }),
  dieselPrice: faker.number.float({ min: 1.4, max: 2, fractionDigits: 2 }),
  answerDays: null,
  ...overrides,
});

export const buildDiscordSettingsInput = (
  overrides: Partial<DiscordWebhookInput> = {},
): DiscordWebhookInput => ({
  discordLocale: faker.helpers.arrayElement(["de", "en"] as const),
  discordWebhookUrl: `https://discord.com/api/webhooks/${faker.string.numeric(18)}/${faker.string.alphanumeric(40)}`,
  discordReminderDays: faker.number.int({ min: 1, max: 60 }),
  discordRequestPing: faker.datatype.boolean(),
  discordAnswerReminder: faker.datatype.boolean(),
  discordAnswerReminderDays: faker.number.int({ min: 1, max: 14 }),
  discordPingEveryone: faker.datatype.boolean(),
  discordNoticeConfirmed: faker.datatype.boolean(),
  discordNoticeDeclined: faker.datatype.boolean(),
  discordNoticeCancelled: faker.datatype.boolean(),
  ...overrides,
});

export const buildSoundEngineerInput = (
  overrides: Partial<SoundEngineerInput> = {},
): SoundEngineerInput => ({
  name: faker.person.fullName(),
  phone: faker.phone.number(),
  email: faker.internet.email(),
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

export const buildDealInput = (overrides: Partial<DealInput> = {}): DealInput => ({
  dealType: faker.helpers.arrayElement(dealTypes),
  fee: faker.number.int({ min: 100, max: 2000 }),
  doorPercent: faker.number.int({ min: 50, max: 100 }),
  costs: faker.number.int({ min: 0, max: 500 }),
  rent: faker.number.int({ min: 0, max: 800 }),
  deposit: faker.number.int({ min: 0, max: 300 }),
  ticketPresale: faker.number.float({ min: 8, max: 25, fractionDigits: 2 }),
  ticketDoor: faker.number.float({ min: 10, max: 30, fractionDigits: 2 }),
  expectedAttendance: faker.number.int({ min: 20, max: 500 }),
  invoiceStatus: faker.helpers.arrayElement(invoiceStatuses),
  gemaReported: faker.datatype.boolean(),
  dealNotes: faker.lorem.sentence(),
  presaleLinks: faker.helpers.multiple(
    () => ({ label: faker.company.name(), url: faker.internet.url() }),
    { count: { min: 1, max: 3 } },
  ),
  ...overrides,
});

export const buildHospitalityInput = (
  overrides: Partial<HospitalityInput> = {},
): HospitalityInput => ({
  catering: faker.datatype.boolean(),
  drinks: faker.lorem.words(),
  buyout: faker.number.int({ min: 5, max: 50 }),
  hospitalityNotes: faker.lorem.sentence(),
  ...overrides,
});

export const buildAccommodationInput = (
  overrides: Partial<AccommodationInput> = {},
): AccommodationInput => ({
  accommodationType: faker.helpers.arrayElement(accommodationTypes),
  accommodationName: faker.company.name(),
  accommodationAddress: `${faker.location.streetAddress()}, ${faker.location.city()}`,
  accommodationLink: faker.internet.url(),
  beds: faker.number.int({ min: 1, max: 8 }),
  checkIn: `${faker.number.int({ min: 12, max: 23 })}:00`,
  breakfast: faker.datatype.boolean(),
  accommodationPaid: faker.datatype.boolean(),
  accommodationNotes: faker.lorem.sentence(),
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

export const buildRehearsalInput = (overrides: Partial<RehearsalInput> = {}): RehearsalInput => ({
  date: faker.date.soon({ days: 60 }).toISOString().slice(0, 10),
  start: "19:00",
  end: "22:00",
  place: faker.location.street(),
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
  .extend(
    "insertContact",
    ({ db }) =>
      async ({
        venueId: givenVenueId,
        ...overrides
      }: Partial<ContactInput> & { venueId?: string } = {}) => {
        const venueId = givenVenueId ?? (await createVenue(db, buildVenueInput()));
        const input = buildContactInput(overrides);
        const id = await createContact(db, venueId, input);
        if (id === undefined) {
          throw new Error("insertContact needs an existing venue");
        }
        return { id, venueId, ...input };
      },
  )
  .extend(
    "insertGig",
    ({ db }) =>
      async (overrides: Partial<NewGig & { status: GigStatus }> = {}) => {
        const { title, date, venueId, answerBy } = buildGigBasicsInput(overrides);
        const input = { title, date, venueId };
        const { status = "pending" } = overrides;
        const id = await createGig(db, { ...input, answerBy });
        await transaction(db, (tx) => tx.orm.Gig.where({ id }).update({ status }));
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
  });
