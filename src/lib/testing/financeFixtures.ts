import { faker } from "@faker-js/faker";

import { ledgerEntrySchema } from "#lib/finance/finance.types.js";
import type { LedgerEntry } from "#lib/finance/finance.types.js";

export const buildLedgerEntry = (overrides: Partial<LedgerEntry> = {}): LedgerEntry =>
  ledgerEntrySchema.parse({
    id: faker.string.uuid(),
    direction: "expense",
    category: "other",
    amount: faker.number.float({ min: 1, max: 500, fractionDigits: 2 }),
    date: faker.date.recent().toISOString().slice(0, 10),
    note: faker.lorem.words(3),
    ...overrides,
  });
