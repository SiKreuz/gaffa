import { faker } from "@faker-js/faker";

import { ledgerCategories, ledgerDirections } from "#lib/enums.js";
import type { EntryAccess } from "#lib/finance/entryAccess.js";
import type { LedgerEntryInput } from "#lib/finance/finance.schema.js";
import type { LedgerEntryId, UserId } from "#lib/ids.js";

import { transaction } from "./db";
import type { Db } from "./db";

export const buildLedgerEntryInput = (
  overrides: Partial<LedgerEntryInput> = {},
): LedgerEntryInput => ({
  direction: faker.helpers.arrayElement(ledgerDirections),
  category: faker.helpers.arrayElement(ledgerCategories),
  amount: faker.number.float({ min: 0.01, max: 2000, fractionDigits: 2 }),
  date: faker.date.recent().toISOString().slice(0, 10),
  note: faker.lorem.words(3),
  heldById: null,
  removeReceipt: false,
  ...overrides,
});

export const buildExpenseInput = (overrides: Partial<LedgerEntryInput> = {}) =>
  buildLedgerEntryInput({ direction: "expense", category: "travel", ...overrides });

export const actor = (id: UserId, access: EntryAccess = "all") => ({ id, access });

export function receiptFile(name = `${faker.system.fileName({ extensionCount: 0 })}.jpg`): File {
  return new File([faker.lorem.paragraphs()], name, { type: "image/jpeg" });
}

export async function settleEntry(db: Db, id: LedgerEntryId, settledById: UserId): Promise<void> {
  await transaction(db, (tx) =>
    tx.orm.LedgerEntry.where({ id }).update({ settledAt: new Date(), settledById }),
  );
}
