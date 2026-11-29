import { faker } from "@faker-js/faker";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import type { LedgerEntryInput } from "#lib/finance/finance.schema.js";

export const buildLedgerEntryInput = (
  overrides: Partial<LedgerEntryInput> = {},
): LedgerEntryInput => ({
  direction: faker.helpers.arrayElement(ledgerDirections),
  category: faker.helpers.arrayElement(ledgerCategories),
  amount: faker.number.float({ min: 0.01, max: 2000, fractionDigits: 2 }),
  date: faker.date.recent().toISOString().slice(0, 10),
  note: faker.lorem.words(3),
  ...overrides,
});
