import { faker } from "@faker-js/faker";

import { ownEntrySchema, ledgerEntrySchema } from "#lib/finance/finance.types.js";
import type { LedgerEntry, OwnEntry } from "#lib/finance/finance.types.js";
import { gigChoiceSchema } from "#lib/gig/gig.types.js";
import type { GigChoice } from "#lib/gig/gig.types.js";
import { userIdSchema } from "#lib/ids.js";

export const buildLedgerEntry = (overrides: Partial<LedgerEntry> = {}): LedgerEntry =>
  ledgerEntrySchema.parse({
    id: faker.string.uuid(),
    direction: "expense",
    category: "other",
    amount: faker.number.float({ min: 1, max: 500, fractionDigits: 2 }),
    date: faker.date.recent().toISOString().slice(0, 10),
    note: faker.lorem.words(3),
    heldBy: null,
    createdById: null,
    settledAt: null,
    receipt: null,
    ...overrides,
  });

type Person = NonNullable<LedgerEntry["heldBy"]>;

export const buildPerson = (overrides: Partial<Person> = {}): Person => ({
  id: userIdSchema.parse(faker.string.uuid()),
  name: faker.person.firstName(),
  ...overrides,
});

export const buildReceipt = (name = `${faker.system.fileName({ extensionCount: 0 })}.jpg`) => ({
  name,
  mimeType: "image/jpeg",
  size: faker.number.int({ min: 10_000, max: 4_000_000 }),
});

export const buildGigChoice = (overrides: Partial<GigChoice> = {}): GigChoice =>
  gigChoiceSchema.parse({
    id: faker.string.uuid(),
    title: faker.music.songName(),
    date: faker.date.recent().toISOString().slice(0, 10),
    venue: { name: faker.company.name(), city: faker.location.city() },
    ...overrides,
  });

export const buildOwnEntry = (overrides: Partial<OwnEntry> = {}): OwnEntry =>
  ownEntrySchema.parse({ ...buildLedgerEntry(), gig: buildGigChoice(), ...overrides });
